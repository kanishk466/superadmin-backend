
import { prisma } from '../prisma.js'
import { hashPassword } from '../utils/password.js'



async function generateClinicCode(name) {
  const prefix = name.substring(0, 3).toUpperCase();
  const random = Math.floor(1000 + Math.random() * 9000); // 4-digit
  return `${prefix}-${random}`;
}

export const SuperAdminService = {
  async log(actorId, action, target, metadata = {}) {
    return prisma.auditLog.create({ data: { actorType: 'SUPERADMIN', actorId, action, target, metadata } })
  },

  // Auth
  async findAdminByEmail(email) {
    return prisma.superAdminUser.findUnique({ where: { email } })
  },

  // Clinics
// async createClinic(adminId, data) {
//   const clinic = await prisma.clinic.create({ data });
//   await this.log(adminId, 'CLINIC_CREATE', clinic.id, data);
//   return clinic;
// },



async  createClinic(data) {
  const {
    name,
    logoUrl,
    address,
    country,
    contactEmail,
    contactPhone,
    adminName,
    adminEmail,
    adminPhone,
    adminPassword,
  } = data

  // 1. Generate unique code
  let clinicCode = await generateClinicCode(name);
  const existing = await prisma.clinic.findUnique({ where: { clinicCode } });
  if (existing) {
    clinicCode = await generateClinicCode(name); // regenerate if duplicate
  }

  // 2. Hash password for clinic admin
  // const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const hashedPassword = await hashPassword(adminPassword);

  // 3. Create everything inside a transaction
  const clinic = await prisma.$transaction(async (tx) => {
    // 3a. Create clinic (without primaryAdminId yet)
    const newClinic = await tx.clinic.create({
      data: {
        name,
        clinicCode,
        logoUrl,
        address,
        adminName,
        adminPhone,
        adminEmail,
        contactPhone,contactEmail,country
      },
    });

    // 3b. Create default Clinic Admin user
    const clinicAdmin = await tx.clinicUser.create({
      data: {
        name: adminName,
        email: adminEmail,
        phone: adminPhone,
        password: hashedPassword,
        clinicId: newClinic.id,
      },
    });

    // 3c. Create Clinic Admin role
    const adminRole = await tx.clinicRole.create({
      data: {
        name: "Clinic Admin",
        clinicId: newClinic.id,
      },
    });

    // 3d. Assign Clinic Admin role to the user
    await tx.clinicUser.update({
      where: { id: clinicAdmin.id },
      data: {
        role: {
          connect: { id: adminRole.id },
        },
      },
    });

    // 3e. Update clinic with primary admin id
    const updatedClinic = await tx.clinic.update({
      where: { id: newClinic.id },
      data: { primaryAdminId: clinicAdmin.id },
      include: { primaryAdmin: true, roles: true, users: true },
    });

    return updatedClinic;
  });

  return clinic;
},


  async listClinics(filter = {}) {
    const { status, q } = filter
    return prisma.clinic.findMany({
      where: {
        status: status || undefined,
        OR: q
          ? [
              { name: { contains: q, mode: 'insensitive' } },
              { country: { contains: q, mode: 'insensitive' } },
              { contactEmail: { contains: q, mode: 'insensitive' } },
            ]
          : undefined,
      },
      orderBy: { createdAt: 'desc' },
    })
  },

  async getClinic(id) {
    return prisma.clinic.findUnique({
      where: { id },
      include: {
        modules: { include: { module: true } },
        roles: true,
        users: { select: { id: true, email: true, name: true, roleId: true, createdAt: true } },
      },
    })
  },

  async updateClinic(adminId, id, data) {
    const clinic = await prisma.clinic.update({ where: { id }, data })
    await this.log(adminId, 'CLINIC_UPDATE', id, data)
    return clinic
  },

  async setClinicStatus(adminId, id, status) {
    const clinic = await prisma.clinic.update({ where: { id }, data: { status } })
    await this.log(adminId, 'CLINIC_STATUS', id, { status })
    return clinic
  },

  // Modules
  async createModule(adminId, data) {
    const mod = await prisma.module.create({ data })
    await this.log(adminId, 'MODULE_CREATE', mod.id, { name: mod.name })
    return mod
  },

  async listModules() {
    return prisma.module.findMany({ orderBy: { name: 'asc' } })
  },

  async getModule(id) {
    return prisma.module.findUnique({ where: { id } })
  },

  async updateModule(adminId, id, data) {
    const mod = await prisma.module.update({ where: { id }, data })
    await this.log(adminId, 'MODULE_UPDATE', id, data)
    return mod
  },

  async softDeleteModule(adminId, id) {
    const mod = await prisma.module.update({ where: { id }, data: { status: 'inactive' } })
    await this.log(adminId, 'MODULE_DELETE', id, {})
    return mod
  },

  // Assignments
  async assignModulesToClinic(adminId, clinicId, moduleIds = []) {
    const payload = moduleIds.map(mId => ({ clinicId, moduleId: mId }))
    await prisma.clinicModule.createMany({ data: payload, skipDuplicates: true })
    await this.log(adminId, 'CLINIC_MODULE_ASSIGN', clinicId, { moduleIds })
    return prisma.clinic.findUnique({ where: { id: clinicId }, include: { modules: { include: { module: true } } } })
  },

  async removeModuleFromClinic(adminId, clinicId, moduleId) {
    await prisma.clinicModule.delete({ where: { clinicId_moduleId: { clinicId, moduleId } } })
    await this.log(adminId, 'CLINIC_MODULE_REMOVE', clinicId, { moduleId })
    return { ok: true }
  },

  // Audit
  async listAuditLogs(limit = 50) {
    return prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: limit })
  },
}

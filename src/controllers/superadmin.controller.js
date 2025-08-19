import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { SuperAdminService } from '../services/superadmin.service.js'
import { verifyPassword } from '../utils/password.js'
import { requiredFields } from '../utils/validate.js'

export const SuperAdminController = {
  // Auth
  async login(req, res, next) {
    try {
      const { email, password } = req.body
      requiredFields({ email, password }, ['email', 'password'])
      const admin = await SuperAdminService.findAdminByEmail(email)
      if (!admin) return res.status(401).json({ error: 'Invalid credentials' })
      const ok = await verifyPassword(password, admin.password)
      if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
      const token = jwt.sign({ sub: admin.id, type: 'SUPERADMIN', email: admin.email }, config.jwtSecret, { expiresIn: '8h' })
      res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } })
    } catch (e) { next(e) }
  },

  // Clinics
  // async createClinic(req, res, next) {
  //   try {
  //     const result = await SuperAdminService.createClinic(req.user.sub, req.body)
  //     res.status(201).json(result)
  //   } catch (e) { next(e) }
  // },




  async createClinic(req, res, next) {
    try {
      const result = await SuperAdminService.createClinic(req.body);
      res.status(201).json({
        message: "Clinic created successfully with default Clinic Admin",
        clinic: result,
      });
    } catch (e) {
      next(e);
    }
  },



  async listClinics(req, res, next) {
    try {
      const data = await SuperAdminService.listClinics({ status: req.query.status, q: req.query.q })
      res.json(data)
    } catch (e) { next(e) }
  },

  async getClinic(req, res, next) {
    try {
      const data = await SuperAdminService.getClinic(req.params.id)
      if (!data) return res.status(404).json({ error: 'Not found' })
      res.json(data)
    } catch (e) { next(e) }
  },

  async updateClinic(req, res, next) {
    try {
      const data = await SuperAdminService.updateClinic(req.user.sub, req.params.id, req.body)
      res.json(data)
    } catch (e) { next(e) }
  },

  async setClinicStatus(req, res, next) {
    try {
      const data = await SuperAdminService.setClinicStatus(req.user.sub, req.params.id, req.body.status)
      res.json(data)
    } catch (e) { next(e) }
  },

  // Modules
  async createModule(req, res, next) {
    try { res.status(201).json(await SuperAdminService.createModule(req.user.sub, req.body)) }
    catch (e) { next(e) }
  },

  async listModules(req, res, next) {
    try { res.json(await SuperAdminService.listModules()) }
    catch (e) { next(e) }
  },

  async getModule(req, res, next) {
    try {
      const data = await SuperAdminService.getModule(req.params.id)
      if (!data) return res.status(404).json({ error: 'Not found' })
      res.json(data)
    } catch (e) { next(e) }
  },

  async updateModule(req, res, next) {
    try { res.json(await SuperAdminService.updateModule(req.user.sub, req.params.id, req.body)) }
    catch (e) { next(e) }
  },

  async deleteModule(req, res, next) {
    try { res.json(await SuperAdminService.softDeleteModule(req.user.sub, req.params.id)) }
    catch (e) { next(e) }
  },

  // Assignments
  async assignModules(req, res, next) {
    try {
      const clinicId = req.params.id
      const { moduleIds } = req.body
      res.json(await SuperAdminService.assignModulesToClinic(req.user.sub, clinicId, moduleIds || []))
    } catch (e) { next(e) }
  },

  async removeModule(req, res, next) {
    try {
      const clinicId = req.params.id
      const moduleId = req.params.mid
      res.json(await SuperAdminService.removeModuleFromClinic(req.user.sub, clinicId, moduleId))
    } catch (e) { next(e) }
  },

  // Audit
  async listAuditLogs(req, res, next) {
    try { res.json(await SuperAdminService.listAuditLogs(Number(req.query.limit) || 50)) }
    catch (e) { next(e) }
  },
}

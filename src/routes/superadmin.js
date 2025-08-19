
import { Router } from 'express'
import { SuperAdminController as C } from '../controllers/superadmin.controller.js'
import { requireAuth, requireSuperAdmin } from '../middleware/auth.js'

const r = Router()

// Auth
r.post('/auth/login', C.login)

// Protected below
r.use(requireAuth, requireSuperAdmin)

// Clinics
r.post('/clinics', C.createClinic)
r.get('/clinics', C.listClinics)
r.get('/clinics/:id', C.getClinic)
r.patch('/clinics/:id', C.updateClinic)
r.patch('/clinics/:id/status', C.setClinicStatus)

// Modules
// r.post('/modules', C.createModule)
r.get('/modules', C.listModules)
// r.get('/modules/:id', C.getModule)
// r.patch('/modules/:id', C.updateModule)
// r.delete('/modules/:id', C.deleteModule)

// Assignments
r.post('/clinics/:id/modules', C.assignModules)
r.delete('/clinics/:id/modules/:mid', C.removeModule)

// Audit Logs
r.get('/audit-logs', C.listAuditLogs)

export default r

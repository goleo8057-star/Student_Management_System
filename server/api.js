import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { verify as verifyTotp } from 'otplib'
import { config } from './config.js'
import { resources, toApiRecord } from './resources.js'

const quote = identifier => `\`${identifier}\``
const invitationRoles = new Set(['teacher', 'staff', 'student'])
const staffResources = new Set([
  'students', 'departments', 'faculty', 'classrooms', 'enrollments', 'fees', 'library', 'hostels',
])
const teacherReadResources = new Set([
  'students', 'courses', 'subjects', 'attendance', 'assignments', 'examinations', 'results',
])
const teacherWriteResources = new Set(['attendance', 'assignments', 'examinations', 'results'])
const studentReadResources = new Set([
  'students', 'subjects', 'enrollments', 'fees', 'examinations', 'results', 'library', 'attendance', 'hostels',
])
const asyncRoute = handler => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next)
}

function sameSecret(input, expected) {
  const inputBuffer = Buffer.from(input)
  const expectedBuffer = Buffer.from(expected)
  return inputBuffer.length === expectedBuffer.length
    && timingSafeEqual(inputBuffer, expectedBuffer)
}

function requireAuth(req, res, next) {
  const match = /^Bearer ([^\s]+)$/.exec(req.get('authorization') || '')
  if (!match) return res.status(401).json({ success: false, message: 'Sign in is required.' })

  try {
    req.auth = jwt.verify(match[1], config.jwtSecret, { algorithms: ['HS256'] })
    return next()
  } catch {
    return res.status(401).json({ success: false, message: 'Your session has expired. Please sign in again.' })
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.auth?.role)) {
      return res.status(403).json({ success: false, message: 'Your account does not have permission to do this.' })
    }
    return next()
  }
}

function canAccessResource(role, resource, action) {
  if (role === 'admin') return true
  if (role === 'staff') return staffResources.has(resource)
  if (role === 'teacher') {
    return action === 'read'
      ? teacherReadResources.has(resource)
      : teacherWriteResources.has(resource)
  }
  return role === 'student' && action === 'read' && studentReadResources.has(resource)
}

function studentScope(definition, auth) {
  if (auth.role !== 'student') return { sql: '', parameters: [] }
  const studentColumn = definition.columns.student_id
  if (!studentColumn || !auth.studentId) {
    const error = new Error('This account is not linked to a student record.')
    error.status = 403
    throw error
  }
  return { sql: ` WHERE ${quote(studentColumn)} = ?`, parameters: [auth.studentId] }
}

function publicUser(auth) {
  return {
    id: auth.userId || null,
    fullName: auth.fullName || 'College Administrator',
    email: auth.sub,
    role: auth.role,
    studentId: auth.studentId || null,
  }
}

function issueAccessToken(user) {
  const accessToken = jwt.sign(
    {
      role: user.role,
      fullName: user.fullName,
      userId: user.userId || null,
      studentId: user.studentId || null,
    },
    config.jwtSecret,
    { algorithm: 'HS256', subject: user.email, expiresIn: '8h' },
  )
  return { accessToken, user: publicUser({ ...user, sub: user.email }) }
}

function normalizeInput(definition, body, { creating = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    const error = new Error('The request body must be a JSON object.')
    error.status = 400
    throw error
  }

  const unknownFields = Object.keys(body).filter(field => !Object.hasOwn(definition.columns, field))
  if (unknownFields.length) {
    const error = new Error(`Unknown field: ${unknownFields[0]}`)
    error.status = 400
    throw error
  }

  if (creating && (body[definition.primaryKey] === undefined || body[definition.primaryKey] === '')) {
    const error = new Error(`${definition.primaryKey} is required.`)
    error.status = 400
    throw error
  }

  const entries = []
  for (const [field, rawValue] of Object.entries(body)) {
    if (field === definition.primaryKey && !creating) continue
    let value = rawValue === '' ? null : rawValue

    if (definition.booleanColumns.includes(field) && value !== null) {
      if (value === true || value === 1 || value === '1' || value === 'Yes') value = 1
      else if (value === false || value === 0 || value === '0' || value === 'No') value = 0
      else {
        const error = new Error(`${field} must be Yes or No.`)
        error.status = 400
        throw error
      }
    }

    entries.push([field, definition.columns[field], value])
  }
  return entries
}

function selectSql(definition) {
  const columns = Object.entries(definition.columns)
    .map(([field, column]) => `${quote(column)} AS ${quote(field)}`)
    .join(', ')
  return `SELECT ${columns} FROM ${quote(definition.table)}`
}

function itemSql(definition) {
  return `${selectSql(definition)} WHERE ${quote(definition.columns[definition.primaryKey])} = ? LIMIT 1`
}

export function createApiRouter(pool) {
  const router = Router()

  router.get('/health', asyncRoute(async (_req, res) => {
    await pool.query('SELECT 1')
    res.json({ success: true, data: { database: 'connected' } })
  }))

  router.post('/auth/login', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  }), asyncRoute(async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    const code = typeof req.body?.code === 'string' ? req.body.code : ''

    if (sameSecret(email, config.adminEmail) && sameSecret(password, config.adminPassword)) {
      const codeIsValid = /^\d{6}$/.test(code)
        && (await verifyTotp({
          secret: config.adminTotpSecret,
          token: code,
          epochTolerance: 30,
        })).valid
      if (!codeIsValid) {
        return res.status(401).json({ success: false, message: 'Invalid email, password, or authenticator code.' })
      }
      return res.json({
        success: true,
        data: issueAccessToken({
          email: config.adminEmail,
          fullName: 'College Administrator',
          role: 'admin',
        }),
      })
    }

    const [users] = await pool.query(
      'SELECT user_id AS userId, full_name AS fullName, email, password_hash AS passwordHash, role, student_id AS studentId FROM users WHERE email = ? AND status = ? LIMIT 1',
      [email, 'active'],
    )
    const user = users[0]
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: 'Invalid email, password, or authenticator code.' })
    }

    return res.json({ success: true, data: issueAccessToken(user) })
  }))

  router.post('/auth/accept-invitation', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  }), asyncRoute(async (req, res) => {
    const token = typeof req.body?.token === 'string' ? req.body.token : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!token || password.length < 12 || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Use a valid invitation link and a password between 12 and 128 characters.' })
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const tokenHash = createHash('sha256').update(token).digest('hex')
      const [invitations] = await connection.query(
        'SELECT invitation_id AS invitationId, email, full_name AS fullName, role, student_id AS studentId, created_by AS createdBy FROM invitations WHERE token_hash = ? AND accepted_at IS NULL AND expires_at > UTC_TIMESTAMP() FOR UPDATE',
        [tokenHash],
      )
      const invitation = invitations[0]
      if (!invitation) {
        await connection.rollback()
        return res.status(410).json({ success: false, message: 'This invitation is invalid, expired, or already used.' })
      }

      const passwordHash = await bcrypt.hash(password, 12)
      await connection.query(
        'INSERT INTO users (full_name, email, password_hash, role, student_id, created_by) VALUES (?, ?, ?, ?, ?, ?)',
        [invitation.fullName, invitation.email, passwordHash, invitation.role, invitation.studentId, invitation.createdBy],
      )
      await connection.query(
        'UPDATE invitations SET accepted_at = UTC_TIMESTAMP() WHERE invitation_id = ?',
        [invitation.invitationId],
      )
      await connection.commit()
      return res.status(201).json({ success: true, data: { email: invitation.email } })
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  }))

  router.use(requireAuth)
  router.use(asyncRoute(async (req, res, next) => {
    if (req.auth.role === 'admin') return next()
    const [rows] = await pool.query(
      'SELECT status FROM users WHERE user_id = ? LIMIT 1',
      [req.auth.userId],
    )
    if (!rows.length || rows[0].status !== 'active') {
      return res.status(401).json({ success: false, message: 'This account is disabled. Contact your college administrator.' })
    }
    return next()
  }))

  router.get('/auth/me', (req, res) => {
    res.json({ success: true, data: publicUser({ ...req.auth, sub: req.auth.sub }) })
  })

  router.get('/college-profile', asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT * FROM college_profile WHERE college_id = 1 LIMIT 1')
    return res.json({ success: true, data: rows[0] || null })
  }))

  router.put('/college-profile', requireRole('admin'), asyncRoute(async (req, res) => {
    const fields = [
      ['collegeName', 'college_name', 150],
      ['collegeCode', 'college_code', 30],
      ['contactEmail', 'contact_email', 255],
      ['phone', 'phone', 32],
      ['website', 'website', 255],
      ['addressLine1', 'address_line1', 255],
      ['addressLine2', 'address_line2', 255],
      ['city', 'city', 100],
      ['state', 'state', 100],
      ['postalCode', 'postal_code', 20],
      ['country', 'country', 100],
    ]
    const requiredFields = new Set([
      'collegeName', 'contactEmail', 'phone', 'addressLine1', 'city', 'state', 'postalCode', 'country',
    ])
    const values = []
    for (const [field, , maxLength] of fields) {
      const value = typeof req.body?.[field] === 'string' ? req.body[field].trim() : ''
      if (requiredFields.has(field) && !value) {
        return res.status(400).json({ success: false, message: `${field} is required.` })
      }
      if (value.length > maxLength) {
        return res.status(400).json({ success: false, message: `${field} is too long.` })
      }
      values.push(value || null)
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[2])) {
      return res.status(400).json({ success: false, message: 'Enter a valid college contact email.' })
    }
    const columns = fields.map(([, column]) => quote(column)).join(', ')
    const placeholders = fields.map(() => '?').join(', ')
    const updates = fields.map(([, column]) => `${quote(column)} = VALUES(${quote(column)})`).join(', ')
    await pool.query(
      `INSERT INTO college_profile (college_id, ${columns}) VALUES (1, ${placeholders}) ON DUPLICATE KEY UPDATE ${updates}`,
      values,
    )
    const [rows] = await pool.query('SELECT * FROM college_profile WHERE college_id = 1 LIMIT 1')
    return res.json({ success: true, data: rows[0] })
  }))

  router.get('/users', requireRole('admin', 'staff'), asyncRoute(async (req, res) => {
    const [rows] = req.auth.role === 'admin'
      ? await pool.query('SELECT user_id AS id, full_name AS fullName, email, role, status, student_id AS studentId, created_at AS createdAt FROM users ORDER BY created_at DESC')
      : await pool.query('SELECT user_id AS id, full_name AS fullName, email, role, status, student_id AS studentId, created_at AS createdAt FROM users WHERE created_by = ? ORDER BY created_at DESC', [req.auth.userId])
    if (req.auth.role === 'staff') return res.json({ success: true, data: rows })
    return res.json({
      success: true,
      data: [{
        id: null,
        fullName: 'College Administrator',
        email: config.adminEmail,
        role: 'admin',
        status: 'active',
        studentId: null,
        createdAt: null,
      }, ...rows],
    })
  }))

  router.put('/users/:id/status', requireRole('admin'), asyncRoute(async (req, res) => {
    const status = req.body?.status
    if (!['active', 'disabled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or disabled.' })
    }
    const [result] = await pool.query('UPDATE users SET status = ? WHERE user_id = ?', [status, req.params.id])
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'User not found.' })
    return res.json({ success: true, data: { id: Number(req.params.id), status } })
  }))

  router.get('/invitations', requireRole('admin', 'staff'), asyncRoute(async (req, res) => {
    const invitationQuery = 'SELECT invitation_id AS id, email, full_name AS fullName, role, student_id AS studentId, expires_at AS expiresAt, created_at AS createdAt FROM invitations WHERE accepted_at IS NULL AND expires_at > UTC_TIMESTAMP()'
    const [rows] = req.auth.role === 'admin'
      ? await pool.query(`${invitationQuery} ORDER BY created_at DESC`)
      : await pool.query(`${invitationQuery} AND created_by = ? ORDER BY created_at DESC`, [req.auth.userId])
    return res.json({ success: true, data: rows })
  }))

  router.post('/invitations', requireRole('admin', 'staff'), asyncRoute(async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : ''
    const role = req.body?.role
    const studentId = req.body?.studentId === '' || req.body?.studentId == null
      ? null
      : Number(req.body.studentId)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Enter a valid email address.' })
    }
    if (!fullName || fullName.length > 120 || fullName.length < 2) {
      return res.status(400).json({ success: false, message: 'Full name must be between 2 and 120 characters.' })
    }
    const allowedInvitationRoles = req.auth.role === 'admin' ? new Set(['staff', 'student']) : new Set(['teacher'])
    if (!invitationRoles.has(role) || !allowedInvitationRoles.has(role)) {
      return res.status(403).json({ success: false, message: req.auth.role === 'admin' ? 'College administrators can invite staff or students. Staff can invite teachers.' : 'Staff can invite teacher accounts only.' })
    }
    if (role === 'student' && (!Number.isSafeInteger(studentId) || studentId < 1)) {
      return res.status(400).json({ success: false, message: 'A valid student record is required for student access.' })
    }
    if (role !== 'student' && studentId !== null) {
      return res.status(400).json({ success: false, message: 'Only student invitations can be linked to a student record.' })
    }
    if (email === config.adminEmail) {
      return res.status(409).json({ success: false, message: 'The administrator email cannot be invited as another account.' })
    }
    const [existingUsers] = await pool.query('SELECT user_id FROM users WHERE email = ? LIMIT 1', [email])
    if (existingUsers.length) {
      return res.status(409).json({ success: false, message: 'An account already exists for this email address.' })
    }
    const [existingInvitations] = await pool.query(
      'SELECT invitation_id FROM invitations WHERE email = ? AND accepted_at IS NULL AND expires_at > UTC_TIMESTAMP() LIMIT 1',
      [email],
    )
    if (existingInvitations.length) {
      return res.status(409).json({ success: false, message: 'There is already a pending invitation for this email address.' })
    }
    if (role === 'student') {
      const [students] = await pool.query('SELECT student_id FROM student WHERE student_id = ? LIMIT 1', [studentId])
      if (!students.length) return res.status(400).json({ success: false, message: 'The selected student record does not exist.' })
    }
    const token = randomBytes(32).toString('base64url')
    const tokenHash = createHash('sha256').update(token).digest('hex')
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000)
    await pool.query(
      'INSERT INTO invitations (email, full_name, role, student_id, token_hash, expires_at, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [email, fullName, role, studentId, tokenHash, expiresAt, req.auth.userId || null],
    )
    return res.status(201).json({
      success: true,
      data: {
        email,
        fullName,
        role,
        studentId,
        invitationUrl: `${config.appBaseUrl}/invite/${token}`,
        expiresAt: expiresAt.toISOString(),
      },
    })
  }))

  router.delete('/invitations/:id', requireRole('admin', 'staff'), asyncRoute(async (req, res) => {
    const [result] = req.auth.role === 'admin'
      ? await pool.query('DELETE FROM invitations WHERE invitation_id = ? AND accepted_at IS NULL', [req.params.id])
      : await pool.query('DELETE FROM invitations WHERE invitation_id = ? AND created_by = ? AND accepted_at IS NULL', [req.params.id, req.auth.userId])
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Pending invitation not found.' })
    return res.json({ success: true, data: { deleted: true } })
  }))

  for (const [path, definition] of Object.entries(resources)) {
    router.get(`/${path}`, asyncRoute(async (req, res) => {
      if (!canAccessResource(req.auth.role, path, 'read')) {
        return res.status(403).json({ success: false, message: 'Your account does not have access to this module.' })
      }
      const scope = studentScope(definition, req.auth)
      const [rows] = await pool.query(`${selectSql(definition)}${scope.sql}`, scope.parameters)
      const data = rows.map(row => {
        const record = toApiRecord(definition, row)
        if (req.auth.role === 'teacher' && path === 'students') {
          return { student_id: record.student_id, name: record.name, dept_id: record.dept_id }
        }
        if (req.auth.role === 'staff' && path === 'faculty') {
          const { salary, ...staffRecord } = record
          return staffRecord
        }
        if (req.auth.role === 'staff' && path === 'departments') {
          const { budget, ...staffRecord } = record
          return staffRecord
        }
        return record
      })
      res.json({ success: true, data })
    }))

    router.get(`/${path}/:id`, asyncRoute(async (req, res) => {
      if (!canAccessResource(req.auth.role, path, 'read')) {
        return res.status(403).json({ success: false, message: 'Your account does not have access to this module.' })
      }
      const scope = studentScope(definition, req.auth)
      const where = `${quote(definition.columns[definition.primaryKey])} = ?${scope.sql ? ` AND ${quote(definition.columns.student_id)} = ?` : ''}`
      const parameters = [req.params.id, ...scope.parameters]
      const [rows] = await pool.query(`${selectSql(definition)} WHERE ${where} LIMIT 1`, parameters)
      if (!rows.length) return res.status(404).json({ success: false, message: 'Record not found.' })
      const record = toApiRecord(definition, rows[0])
      if (req.auth.role === 'teacher' && path === 'students') {
        return res.json({ success: true, data: { student_id: record.student_id, name: record.name, dept_id: record.dept_id } })
      }
      if (req.auth.role === 'staff' && path === 'faculty') {
        const { salary, ...staffRecord } = record
        return res.json({ success: true, data: staffRecord })
      }
      if (req.auth.role === 'staff' && path === 'departments') {
        const { budget, ...staffRecord } = record
        return res.json({ success: true, data: staffRecord })
      }
      return res.json({ success: true, data: record })
    }))

    router.post(`/${path}`, asyncRoute(async (req, res) => {
      if (!canAccessResource(req.auth.role, path, 'write')) {
        return res.status(403).json({ success: false, message: 'Your account cannot create records in this module.' })
      }
      const entries = normalizeInput(definition, req.body, { creating: true })
      const columns = entries.map(([, column]) => quote(column)).join(', ')
      const placeholders = entries.map(() => '?').join(', ')
      await pool.query(
        `INSERT INTO ${quote(definition.table)} (${columns}) VALUES (${placeholders})`,
        entries.map(([, , value]) => value),
      )
      const [rows] = await pool.query(itemSql(definition), [req.body[definition.primaryKey]])
      return res.status(201).json({ success: true, data: toApiRecord(definition, rows[0]) })
    }))

    router.put(`/${path}/:id`, asyncRoute(async (req, res) => {
      if (!canAccessResource(req.auth.role, path, 'write')) {
        return res.status(403).json({ success: false, message: 'Your account cannot update records in this module.' })
      }
      const entries = normalizeInput(definition, req.body)
      if (!entries.length) {
        return res.status(400).json({ success: false, message: 'Provide at least one field to update.' })
      }

      const assignments = entries.map(([, column]) => `${quote(column)} = ?`).join(', ')
      const [result] = await pool.query(
        `UPDATE ${quote(definition.table)} SET ${assignments} WHERE ${quote(definition.columns[definition.primaryKey])} = ?`,
        [...entries.map(([, , value]) => value), req.params.id],
      )
      if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Record not found.' })

      const [rows] = await pool.query(itemSql(definition), [req.params.id])
      return res.json({ success: true, data: toApiRecord(definition, rows[0]) })
    }))

    router.delete(`/${path}/:id`, asyncRoute(async (req, res) => {
      if (!canAccessResource(req.auth.role, path, 'write')) {
        return res.status(403).json({ success: false, message: 'Your account cannot delete records in this module.' })
      }
      const [result] = await pool.query(
        `DELETE FROM ${quote(definition.table)} WHERE ${quote(definition.columns[definition.primaryKey])} = ?`,
        [req.params.id],
      )
      if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Record not found.' })
      return res.json({ success: true, data: { deleted: true } })
    }))
  }

  return router
}

export function handleApiError(error, _req, res, _next) {
  if (error.status) {
    return res.status(error.status).json({ success: false, message: error.message })
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body contains invalid JSON.' })
  }
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ success: false, message: 'A record with one of these unique values already exists.' })
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ success: false, message: 'A referenced record does not exist.' })
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ success: false, message: 'This record is referenced by other records and cannot be deleted.' })
  }
  if ([
    'ER_BAD_NULL_ERROR',
    'ER_NO_DEFAULT_FOR_FIELD',
    'ER_DATA_TOO_LONG',
    'ER_TRUNCATED_WRONG_VALUE',
    'ER_CHECK_CONSTRAINT_VIOLATED',
  ].includes(error.code)) {
    return res.status(400).json({ success: false, message: 'The record does not satisfy the database requirements.' })
  }

  console.error('API request failed:', error)
  return res.status(500).json({ success: false, message: 'The server could not complete the request.' })
}

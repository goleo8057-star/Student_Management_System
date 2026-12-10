import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { generate } from 'otplib'
import bcrypt from 'bcryptjs'

process.env.MYSQL_HOST = '127.0.0.1'
process.env.MYSQL_USER = 'test'
process.env.MYSQL_PASSWORD = 'test'
process.env.MYSQL_DATABASE = 'SMS'
process.env.ADMIN_EMAIL = 'test-admin@campus.test'
process.env.ADMIN_PASSWORD = 'a-test-password'
process.env.JWT_SECRET = 'test-secret-that-is-at-least-thirty-two-characters'
process.env.ADMIN_TOTP_SECRET = 'JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP'

const { createApiRouter, handleApiError } = await import('./api.js')
const queries = []
const teacherPasswordHash = await bcrypt.hash('teacher-password-with-12', 4)
const studentPasswordHash = await bcrypt.hash('student-password-with-12', 4)
const fakePool = {
  async query(sql, parameters = []) {
    queries.push({ sql, parameters })
    if (sql === 'SELECT 1') return [[{ 1: 1 }], []]
    if (sql.includes('FROM users WHERE email = ?')) {
      const users = {
        'teacher@campus.test': {
          userId: 20,
          fullName: 'Test Teacher',
          email: 'teacher@campus.test',
          passwordHash: teacherPasswordHash,
          role: 'teacher',
          studentId: null,
        },
        'student@campus.test': {
          userId: 21,
          fullName: 'Test Student',
          email: 'student@campus.test',
          passwordHash: studentPasswordHash,
          role: 'student',
          studentId: 7,
        },
      }
      const user = users[parameters[0]]
      return [user ? [user] : [], []]
    }
    if (sql.includes('FROM invitations WHERE email = ?')) return [[], []]
    if (sql.startsWith('INSERT INTO invitations')) return [{ insertId: 31, affectedRows: 1 }, []]
    if (sql.startsWith('SELECT status FROM users')) return [[{ status: 'active' }], []]
    if (sql.includes('FROM `student`')) {
      const requestedId = sql.includes(' WHERE `student_id` = ?') ? parameters[0] : null
      if (requestedId !== null && Number(requestedId) !== 7) return [[], []]
      return [[{
        student_id: 7,
        name: 'Test Student',
        email: 'student@example.com',
        phone: '1234567890',
        dob: '2005-01-02',
        dept_id: 1,
        age: 20,
        gender: 'Other',
      }], []]
    }
    if (sql.startsWith('INSERT INTO `CLASSROOM`')) return [{ affectedRows: 1 }, []]
    if (sql.includes('FROM `CLASSROOM`')) {
      return [[{
        class_id: 12,
        student_id: 7,
        class_name: 'A',
        room_number: 4,
        building_name: 'Main',
        capacity: 30,
        floor_number: 1,
        course_name: 'Science',
      }], []]
    }
    throw new Error(`Unexpected SQL in test: ${sql}`)
  },
}

const app = express()
app.use(express.json())
app.use('/api', createApiRouter(fakePool))
app.use(handleApiError)
let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}/api`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve())
  })
})

test('health endpoint checks MySQL without requiring sign-in', async () => {
  const response = await fetch(`${baseUrl}/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), {
    success: true,
    data: { database: 'connected' },
  })
})

test('login token authorizes a database collection request', async () => {
  const missingCode = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test-admin@campus.test', password: 'a-test-password' }),
  })
  assert.equal(missingCode.status, 401)

  const invalidCode = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-admin@campus.test',
      password: 'a-test-password',
      code: 'abc123',
    }),
  })
  assert.equal(invalidCode.status, 401)

  const login = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-admin@campus.test',
      password: 'a-test-password',
      code: await generate({ secret: process.env.ADMIN_TOTP_SECRET }),
    }),
  })
  assert.equal(login.status, 200)
  const { data: { accessToken } } = await login.json()

  const unauthorized = await fetch(`${baseUrl}/students`)
  assert.equal(unauthorized.status, 401)

  const response = await fetch(`${baseUrl}/students`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  assert.equal(response.status, 200)
  const result = await response.json()
  assert.equal(result.data[0].student_id, 7)
  assert.equal(result.data[0].name, 'Test Student')
})

test('classroom create maps the frontend field to the SQL schema column', async () => {
  const login = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-admin@campus.test',
      password: 'a-test-password',
      code: await generate({ secret: process.env.ADMIN_TOTP_SECRET }),
    }),
  })
  const { data: { accessToken } } = await login.json()
  const response = await fetch(`${baseUrl}/classrooms`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      class_id: 12,
      student_id: 7,
      class_name: 'A',
      room_number: 4,
      building_name: 'Main',
      capacity: 30,
      floor_number: 1,
      course_name: 'Science',
    }),
  })

  assert.equal(response.status, 201)
  assert.equal((await response.json()).data.class_id, 12)
  const insert = queries.find(({ sql }) => sql.startsWith('INSERT INTO `CLASSROOM`'))
  assert.ok(insert.sql.includes('`CLASS_ID`'))
  assert.deepEqual(insert.parameters, [12, 7, 'A', 4, 'Main', 30, 1, 'Science'])
})

test('teacher permissions restrict modules and hide student contact details', async () => {
  const login = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'teacher@campus.test', password: 'teacher-password-with-12' }),
  })
  assert.equal(login.status, 200)
  const { data: { accessToken, user } } = await login.json()
  assert.equal(user.role, 'teacher')

  const students = await fetch(`${baseUrl}/students`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  assert.equal(students.status, 200)
  assert.deepEqual((await students.json()).data[0], {
    student_id: 7,
    name: 'Test Student',
    dept_id: 1,
  })

  const departments = await fetch(`${baseUrl}/departments`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  assert.equal(departments.status, 403)

  const createStudent = await fetch(`${baseUrl}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ student_id: 8, name: 'Another Student' }),
  })
  assert.equal(createStudent.status, 403)
})

test('student collection and item reads are restricted to the linked student record', async () => {
  const login = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@campus.test', password: 'student-password-with-12' }),
  })
  assert.equal(login.status, 200)
  const { data: { accessToken } } = await login.json()
  const headers = { Authorization: `Bearer ${accessToken}` }

  const collection = await fetch(`${baseUrl}/students`, { headers })
  assert.equal(collection.status, 200)
  const collectionQuery = queries.at(-1)
  assert.match(collectionQuery.sql, /WHERE `student_id` = \?/)
  assert.deepEqual(collectionQuery.parameters, [7])

  const otherStudent = await fetch(`${baseUrl}/students/8`, { headers })
  assert.equal(otherStudent.status, 404)
  const departments = await fetch(`${baseUrl}/departments`, { headers })
  assert.equal(departments.status, 403)
})

test('administrator invitations return a shareable token while persisting only its hash', async () => {
  const login = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test-admin@campus.test',
      password: 'a-test-password',
      code: await generate({ secret: process.env.ADMIN_TOTP_SECRET }),
    }),
  })
  const { data: { accessToken } } = await login.json()
  const response = await fetch(`${baseUrl}/invitations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({
      email: 'new-teacher@campus.test',
      fullName: 'New Teacher',
      role: 'teacher',
    }),
  })
  assert.equal(response.status, 201)
  const { data } = await response.json()
  const token = new URL(data.invitationUrl).pathname.split('/').at(-1)
  assert.match(token, /^[A-Za-z0-9_-]{43}$/)
  const insert = queries.findLast(({ sql }) => sql.startsWith('INSERT INTO invitations'))
  assert.equal(insert.parameters[4].length, 64)
  assert.equal(insert.parameters.includes(token), false)
  assert.ok(Math.abs(new Date(data.expiresAt).getTime() - Date.now() - 72 * 60 * 60 * 1000) < 5000)
})

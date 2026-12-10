import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

function required(name) {
  const value = process.env[name]
  if (!value || !value.trim()) throw new Error(`Missing required server environment variable: ${name}`)
  return value
}

function port(name, fallback) {
  const value = Number(process.env[name] || fallback)
  if (!Number.isInteger(value) || value < 1 || value > 65535) {
    throw new Error(`${name} must be a valid TCP port between 1 and 65535.`)
  }
  return value
}

const jwtSecret = required('JWT_SECRET')
if (Buffer.byteLength(jwtSecret) < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.')
}
if (jwtSecret.startsWith('replace_with_')) {
  throw new Error('Replace the JWT_SECRET placeholder with a random secret.')
}

const adminEmail = required('ADMIN_EMAIL').trim().toLowerCase()
const adminPassword = required('ADMIN_PASSWORD')
const mysqlPassword = required('MYSQL_PASSWORD')
const adminTotpSecret = required('ADMIN_TOTP_SECRET').trim().toUpperCase()
if (adminEmail === 'admin@example.com' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
  throw new Error('Set ADMIN_EMAIL to a real administrator email address.')
}
if (adminPassword.length < 12 || adminPassword.startsWith('replace_with_')) {
  throw new Error('Set ADMIN_PASSWORD to a unique password of at least 12 characters.')
}
if (mysqlPassword.startsWith('replace_with_')) {
  throw new Error('Set MYSQL_PASSWORD to the password for your MySQL user.')
}
if (!/^[A-Z2-7]{32,}$/.test(adminTotpSecret)) {
  throw new Error('Set ADMIN_TOTP_SECRET using the setup:totp command.')
}

export const config = {
  host: process.env.API_HOST || '127.0.0.1',
  port: port('API_PORT', 5000),
  mysql: {
    host: required('MYSQL_HOST'),
    port: port('MYSQL_PORT', 3306),
    user: required('MYSQL_USER'),
    password: mysqlPassword,
    database: required('MYSQL_DATABASE'),
  },
  adminEmail,
  adminPassword,
  adminTotpSecret,
  jwtSecret,
  appBaseUrl: (process.env.APP_BASE_URL || 'http://localhost:5173').replace(/\/$/, ''),
  allowedOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
}

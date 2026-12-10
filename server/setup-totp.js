import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { generateSecret, generateURI } from 'otplib'
import qrcode from 'qrcode-terminal'

const envPath = fileURLToPath(new URL('./.env', import.meta.url))
let contents

try {
  contents = await readFile(envPath, 'utf8')
} catch (error) {
  if (error.code === 'ENOENT') {
    throw new Error('Copy server/.env.example to server/.env and set ADMIN_EMAIL first.')
  }
  throw error
}

const values = dotenv.parse(contents)
const email = values.ADMIN_EMAIL?.trim()
if (!email || email === 'admin@example.com') {
  throw new Error('Set ADMIN_EMAIL in server/.env before generating the authenticator code.')
}

if (values.ADMIN_TOTP_SECRET && !values.ADMIN_TOTP_SECRET.startsWith('run_npm_setup_totp')) {
  throw new Error('An authenticator secret is already configured. Remove ADMIN_TOTP_SECRET to rotate it.')
}

const secret = generateSecret()
const setupUri = generateURI({ issuer: 'CampusFlow', label: email, secret })
const nextContents = /^ADMIN_TOTP_SECRET=.*$/m.test(contents)
  ? contents.replace(/^ADMIN_TOTP_SECRET=.*$/m, `ADMIN_TOTP_SECRET=${secret}`)
  : `${contents.trimEnd()}\nADMIN_TOTP_SECRET=${secret}\n`

await writeFile(envPath, nextContents, { mode: 0o600 })
console.log('Authenticator secret saved to the private server/.env file.')
console.log('Scan this QR code with your authenticator app. Keep it private:')
qrcode.generate(setupUri, { small: true })
console.log('After scanning, restart the API and enter the current 6-digit code when signing in.')

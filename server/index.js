import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { config } from './config.js'
import { pool } from './db.js'
import { createApiRouter, handleApiError } from './api.js'

const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('This browser origin is not allowed by CORS.'))
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '1mb' }))
app.use('/api', createApiRouter(pool))
app.use((req, res) => res.status(404).json({ success: false, message: 'API route not found.' }))
app.use(handleApiError)

const server = app.listen(config.port, config.host, () => {
  console.log(`CampusFlow API listening on http://${config.host}:${config.port}`)
})

async function shutdown(exitCode = 0) {
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve())
  })
  await pool.end()
  process.exitCode = exitCode
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    shutdown().catch(error => {
      console.error('Error while shutting down the API:', error)
      process.exitCode = 1
    })
  })
}

try {
  await pool.query('SELECT 1')
  console.log(`Connected to MySQL database "${config.mysql.database}".`)
} catch (error) {
  console.error('Could not connect to MySQL. Check server/.env and ensure the database is running.')
  console.error(error.message)
  await shutdown(1)
}

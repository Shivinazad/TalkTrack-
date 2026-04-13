import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import logger from './utils/logger'
import { errorHandler } from './middleware/auth'

// Routes
import authRoutes from './routes/auth'
import scenarioRoutes from './routes/scenarios'
import sessionRoutes from './routes/sessions'
import progressRoutes from './routes/progress'
import organizationRoutes from './routes/organizations'

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(helmet())
app.use(compression() as any)
app.use(cors())
app.use(express.json())

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
})
app.use(limiter)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/scenarios', scenarioRoutes)
app.use('/api/sessions', sessionRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/organizations', organizationRoutes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' })
})

// Error handler
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`)
})

export default app

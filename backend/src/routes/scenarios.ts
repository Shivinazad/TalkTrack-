import { Router } from 'express'
import { AuthRequest, authMiddleware } from '../middleware/auth'
import { getScenarios, getScenarioById } from '../services/scenario'
import { createSession } from '../services/session'
import { startSessionSchema } from '../types'
import logger from '../utils/logger'

const router = Router()

router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const scenarios = await getScenarios()
    res.json(scenarios)
  } catch (error) {
    next(error)
  }
})

router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const scenario = await getScenarioById(req.params.id)
    if (!scenario) {
      return res.status(404).json({ error: 'Scenario not found' })
    }
    res.json(scenario)
  } catch (error) {
    next(error)
  }
})

router.post('/:id/start', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const input = startSessionSchema.parse(req.body)

    const session = await createSession(req.userId, req.params.id, input.modeId)
    res.json(session)
  } catch (error: any) {
    logger.error('Start scenario error:', error)
    res.status(400).json({ error: error.message })
  }
})

export default router

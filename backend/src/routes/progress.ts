import { Router } from 'express'
import { AuthRequest, authMiddleware } from '../middleware/auth'
import { getUserProgress, getScenarioProgress } from '../services/progress'

const router = Router()

router.get('/', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const progress = await getUserProgress(req.userId)
    res.json(progress)
  } catch (error) {
    next(error)
  }
})

router.get('/:scenarioId', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const progress = await getScenarioProgress(req.userId, req.params.scenarioId)
    res.json(progress)
  } catch (error) {
    next(error)
  }
})

export default router

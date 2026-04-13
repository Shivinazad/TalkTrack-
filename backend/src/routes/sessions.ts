import { Router } from 'express'
import { AuthRequest, authMiddleware } from '../middleware/auth'
import { messageSchema } from '../types'
import { addMessageToSession, getSession, restartSession, rewindSession } from '../services/session'
import { rewindSessionSchema, startSessionSchema } from '../types'
import prisma from '../db'
import logger from '../utils/logger'

const router = Router()

router.get('/:id', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const ownership = await prisma.session.findUnique({
      where: { id: req.params.id },
      select: { userId: true },
    })

    if (!ownership) {
      return res.status(404).json({ error: 'Session not found' })
    }

    if (ownership.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    const session = await getSession(req.params.id)
    if (!session) {
      return res.status(404).json({ error: 'Session not found' })
    }

    res.json(session)
  } catch (error) {
    next(error)
  }
})

router.post('/:id/message', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const input = messageSchema.parse(req.body)
    
    // Verify session belongs to user
    const ownership = await prisma.session.findUnique({
      where: { id: req.params.id },
      select: { userId: true },
    })

    if (!ownership) {
      return res.status(404).json({ error: 'Session not found' })
    }

    if (ownership.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    const result = await addMessageToSession(req.params.id, input.message)
    res.json(result)
  } catch (error: any) {
    logger.error('Message error:', error)
    res.status(400).json({ error: error.message })
  }
})

router.post('/:id/restart', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const ownership = await prisma.session.findUnique({
      where: { id: req.params.id },
      select: { userId: true },
    })

    if (!ownership) {
      return res.status(404).json({ error: 'Session not found' })
    }

    if (ownership.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    const input = startSessionSchema.parse(req.body)
    const session = await restartSession(req.params.id, input.modeId)
    res.json(session)
  } catch (error: any) {
    logger.error('Restart session error:', error)
    res.status(400).json({ error: error.message })
  }
})

router.post('/:id/rewind', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const ownership = await prisma.session.findUnique({
      where: { id: req.params.id },
      select: { userId: true },
    })

    if (!ownership) {
      return res.status(404).json({ error: 'Session not found' })
    }

    if (ownership.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    const input = rewindSessionSchema.parse(req.body)
    const session = await rewindSession(req.params.id, input.steps || 1)
    res.json(session)
  } catch (error: any) {
    logger.error('Rewind session error:', error)
    res.status(400).json({ error: error.message })
  }
})

export default router

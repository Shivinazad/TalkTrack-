import { Router } from 'express'
import { AuthRequest, authMiddleware } from '../middleware/auth'
import {
  cohortCreateSchema,
  cohortMembersSchema,
  organizationSetupSchema,
  scenarioPackCreateSchema,
} from '../types'
import {
  createCohort,
  createOrganizationWorkspace,
  createScenarioPack,
  exportOrganizationReport,
  getOrganizationOverview,
  updateCohortMembers,
} from '../services/organization'
import logger from '../utils/logger'

const router = Router()

router.get('/me', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const overview = await getOrganizationOverview(req.userId)
    res.json(overview)
  } catch (error) {
    next(error)
  }
})

router.get('/me/export', authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const format = req.query.format === 'csv' ? 'csv' : 'json'
    const exportResult = await exportOrganizationReport(req.userId, format)

    res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`)
    res.type(exportResult.contentType).send(exportResult.body)
  } catch (error) {
    next(error)
  }
})

router.post('/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const input = organizationSetupSchema.parse(req.body)
    const overview = await createOrganizationWorkspace(req.userId, input)
    res.status(201).json(overview)
  } catch (error: any) {
    logger.error('Create organization workspace error:', error)
    res.status(400).json({ error: error.message })
  }
})

router.post('/me/cohorts', authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const input = cohortCreateSchema.parse(req.body)
    const overview = await createCohort(req.userId, input)
    res.status(201).json(overview)
  } catch (error: any) {
    logger.error('Create cohort error:', error)
    res.status(400).json({ error: error.message })
  }
})

router.patch('/me/cohorts/:cohortId/members', authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const input = cohortMembersSchema.parse(req.body)
    const overview = await updateCohortMembers(req.userId, req.params.cohortId, input)
    res.json(overview)
  } catch (error: any) {
    logger.error('Update cohort members error:', error)
    res.status(400).json({ error: error.message })
  }
})

router.post('/me/packs', authMiddleware, async (req: AuthRequest, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const input = scenarioPackCreateSchema.parse(req.body)
    const overview = await createScenarioPack(req.userId, input)
    res.status(201).json(overview)
  } catch (error: any) {
    logger.error('Create scenario pack error:', error)
    res.status(400).json({ error: error.message })
  }
})

export default router

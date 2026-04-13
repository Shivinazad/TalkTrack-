import { Router } from 'express'
import { registerSchema, loginSchema } from '../types'
import { registerUser, loginUser } from '../services/auth'
import logger from '../utils/logger'

const router = Router()

router.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body)
    const result = await registerUser(input)
    res.json(result)
  } catch (error) {
    next(error)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body)
    const result = await loginUser(input)
    res.json(result)
  } catch (error: any) {
    res.status(401).json({ error: error.message })
  }
})

router.post('/refresh', (req, res) => {
  // Implement refresh token logic if needed
  res.json({ message: 'Token refreshed' })
})

export default router

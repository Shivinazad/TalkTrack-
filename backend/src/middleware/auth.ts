import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '../utils/auth'
import logger from '../utils/logger'

export interface AuthRequest extends Request {
  userId?: string
  user?: { id: string; email: string; name: string }
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid token' })
    }

    const token = authHeader.substring(7)
    const decoded = verifyToken(token)
    req.userId = decoded.userId
    next()
  } catch (error) {
    logger.error('Auth middleware error:', error)
    res.status(401).json({ error: 'Invalid token' })
  }
}

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  logger.error('Unhandled error:', err)
  
  if (err.name === 'PrismaClientKnownRequestError') {
    return res.status(400).json({ error: 'Database error' })
  }

  res.status(500).json({ error: 'Internal server error' })
}

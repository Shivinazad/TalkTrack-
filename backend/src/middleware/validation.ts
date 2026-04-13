import { Request, Response, NextFunction } from 'express'

export function validateRequest(schema: any) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validated = schema.parse(req.body)
      req.body = validated
      next()
    } catch (error: any) {
      res.status(400).json({
        error: 'Validation error',
        details: error.errors,
      })
    }
  }
}

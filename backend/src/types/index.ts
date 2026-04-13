import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

export const messageSchema = z.object({
  message: z.string().min(1).max(2000),
})

export const startSessionSchema = z.object({
  modeId: z.string().optional(),
})

export const rewindSessionSchema = z.object({
  steps: z.number().int().min(1).max(3).optional(),
})

export const organizationSetupSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(80).optional(),
  industry: z.string().min(2).max(120),
  plan: z.string().min(2).max(80).optional(),
})

export const cohortCreateSchema = z.object({
  name: z.string().min(2).max(120),
  focusArea: z.string().min(2).max(120),
  description: z.string().max(1000).optional(),
  memberUserIds: z.array(z.string().min(1)).optional(),
})

export const cohortMembersSchema = z.object({
  memberUserIds: z.array(z.string().min(1)).min(1),
})

export const scenarioPackCreateSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(10).max(2000),
  targetAudience: z.string().min(2).max(120),
  scenarioIds: z.array(z.string().min(1)).min(1),
  cohortId: z.string().optional(),
  launchStatus: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type MessageInput = z.infer<typeof messageSchema>
export type StartSessionInput = z.infer<typeof startSessionSchema>
export type RewindSessionInput = z.infer<typeof rewindSessionSchema>
export type OrganizationSetupInput = z.infer<typeof organizationSetupSchema>
export type CohortCreateInput = z.infer<typeof cohortCreateSchema>
export type CohortMembersInput = z.infer<typeof cohortMembersSchema>
export type ScenarioPackCreateInput = z.infer<typeof scenarioPackCreateSchema>

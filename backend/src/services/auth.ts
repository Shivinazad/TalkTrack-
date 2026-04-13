import prisma from '../db'
import { generateToken, hashPassword, comparePassword } from '../utils/auth'
import logger from '../utils/logger'
import { RegisterInput, LoginInput } from '../types'

export async function registerUser(input: RegisterInput) {
  try {
    // Check if user exists
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    })

    if (existing) {
      throw new Error('User already exists')
    }

    // Hash password
    const hashedPassword = await hashPassword(input.password)

    // Create user
    const user = await prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        password: hashedPassword,
      },
    })

    // Generate token
    const token = generateToken(user.id)

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId,
      },
      token,
    }
  } catch (error) {
    logger.error('Registration error:', error)
    throw error
  }
}

export async function loginUser(input: LoginInput) {
  try {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    })

    if (!user) {
      throw new Error('Invalid email or password')
    }

    // Compare password
    const isPasswordValid = await comparePassword(input.password, user.password)
    if (!isPasswordValid) {
      throw new Error('Invalid email or password')
    }

    // Generate token
    const token = generateToken(user.id)

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organizationId,
      },
      token,
    }
  } catch (error) {
    logger.error('Login error:', error)
    throw error
  }
}

export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      organizationId: true,
    },
  })
}

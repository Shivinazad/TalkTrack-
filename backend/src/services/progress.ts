import prisma from '../db'
import logger from '../utils/logger'
import { buildProgressInsights } from '../utils/progressInsights'

export async function getUserProgress(userId: string) {
  try {
    const [sessions, progressRows, scenarios] = await Promise.all([
      prisma.session.findMany({
        where: { userId },
        include: {
          scenario: true,
          messages: {
            select: {
              id: true,
              role: true,
              content: true,
              timestamp: true,
              emotionalState: true,
              feedback: true,
            },
          },
        },
      }),
      prisma.progress.findMany({
        where: { userId },
        include: { scenario: { select: { title: true } } },
      }),
      prisma.scenario.findMany({
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          difficulty: true,
          estimatedTime: true,
        },
      }),
    ])

    const totalSessions = sessions.length
    const completedSessions = sessions.filter((session) => session.status === 'COMPLETED')
    const averageScore = completedSessions.length
      ? completedSessions.reduce((sum, session) => sum + (session.score || 0), 0) / completedSessions.length
      : 0

    const favoriteProgress = progressRows.reduce<typeof progressRows[number] | null>((best, current) => {
      if (!best) {
        return current
      }

      return (current.averageScore || 0) > (best.averageScore || 0) ? current : best
    }, null)

    const favoriteScenario = favoriteProgress?.scenario.title || '-'

    const recentProgress = progressRows
      .slice()
      .sort((first, second) => new Date(second.lastPracticed).getTime() - new Date(first.lastPracticed).getTime())
      .slice(0, 5)
      .map((progress) => ({
        scenarioId: progress.scenarioId,
        scenarioName: progress.scenario.title,
        totalAttempts: progress.totalAttempts,
        averageScore: Math.round(progress.averageScore),
        lastPracticed: progress.lastPracticed,
      }))

    const insights = buildProgressInsights(sessions, progressRows, scenarios)

    return {
      totalSessions,
      completedSessions: completedSessions.length,
      averageScore: Math.round(averageScore),
      favoriteScenario,
      recentProgress,
      ...insights,
    }
  } catch (error) {
    logger.error('Get progress error:', error)
    throw error
  }
}

export async function getScenarioProgress(userId: string, scenarioId: string) {
  try {
    return await prisma.progress.findUnique({
      where: { userId_scenarioId: { userId, scenarioId } },
    })
  } catch (error) {
    logger.error('Get scenario progress error:', error)
    throw error
  }
}

import prisma from '../db'
import logger from '../utils/logger'
import { getConversationModesForScenario, summarizeConversationMode } from '../data/conversationModes'

function enrichScenario(scenario: any) {
  return {
    ...scenario,
    availableModes: getConversationModesForScenario(scenario.title).map(summarizeConversationMode),
  }
}

export async function getScenarios() {
  try {
    const scenarios = await prisma.scenario.findMany({
      include: {
        aiCharacter: {
          select: {
            name: true,
            role: true,
            defaultEmotion: true,
          },
        },
      },
    })

    return scenarios.map(enrichScenario)
  } catch (error) {
    logger.error('Get scenarios error:', error)
    throw error
  }
}

export async function getScenarioById(scenarioId: string) {
  try {
    const scenario = await prisma.scenario.findUnique({
      where: { id: scenarioId },
      include: {
        aiCharacter: true,
      },
    })

    return scenario ? enrichScenario(scenario) : null
  } catch (error) {
    logger.error('GetScenario error:', error)
    throw error
  }
}

import { v4 as uuidv4 } from 'uuid'
import prisma from '../db'
import { generateAIResponse, generateFeedback } from '../utils/openai'
import logger from '../utils/logger'
import {
  ConversationModeDefinition,
  ConversationModeSummary,
  getConversationMode,
  getConversationModesForScenario,
  summarizeConversationMode,
} from '../data/conversationModes'
import { ConversationSignalSnapshot, ConversationMessageLike, deriveConversationSignals } from '../utils/conversation'

type StoredMessage = {
  id: string
  role: string
  content: string
  timestamp: string | Date
  feedback?: string | null
  emotionalState?: string | null
}

type ScenarioBrief = {
  id: string
  title: string
  description: string
  category: string
  difficulty: string
  estimatedTime: number
  context: string
  objectives: string
  aiCharacter: {
    name: string
    role: string
    defaultEmotion: string
  }
  selectedMode: ConversationModeSummary
  availableModes: ConversationModeSummary[]
}

type SessionPayload = {
  sessionId: string
  scenarioId: string
  scenario: ScenarioBrief
  scenarioTitle: string
  selectedMode: ConversationModeSummary
  availableModes: ConversationModeSummary[]
  branchLabel: string
  toneLabel: string
  paceLabel: string
  coachHint: string
  aiCharacter: {
    name: string
    role: string
    emotionalState: string
  }
  messages: StoredMessage[]
  progress: number
  score?: number
  latestFeedback?: string | null
  summary?: string | null
  isComplete: boolean
}

function normalizeMessages(messages: StoredMessage[]) {
  return [...messages].sort((first, second) => {
    const firstTimestamp = first.timestamp ? new Date(first.timestamp).getTime() : 0
    const secondTimestamp = second.timestamp ? new Date(second.timestamp).getTime() : 0
    return firstTimestamp - secondTimestamp
  })
}

function resolveSelectedMode(scenarioTitle: string, modeId?: string): ConversationModeDefinition {
  return getConversationMode(scenarioTitle, modeId)
}

function mapScenarioForResponse(scenario: any, selectedMode: ConversationModeDefinition): ScenarioBrief {
  const availableModes = getConversationModesForScenario(scenario.title).map(summarizeConversationMode)

  return {
    id: scenario.id,
    title: scenario.title,
    description: scenario.description,
    category: scenario.category,
    difficulty: scenario.difficulty,
    estimatedTime: scenario.estimatedTime,
    context: `${scenario.context} ${selectedMode.contextAddendum}`.trim(),
    objectives: `${scenario.objectives} ${selectedMode.objectiveAddendum}`.trim(),
    aiCharacter: {
      name: selectedMode.character.name,
      role: selectedMode.character.role,
      defaultEmotion: selectedMode.character.defaultEmotion,
    },
    selectedMode: summarizeConversationMode(selectedMode),
    availableModes,
  }
}

function buildSessionPayload(params: {
  sessionId: string
  scenarioId: string
  scenario: any
  selectedMode: ConversationModeDefinition
  messages: StoredMessage[]
  progress: number
  score?: number
  latestFeedback?: string | null
  summary?: string | null
  isComplete: boolean
  aiEmotionalState: string
  signals: ConversationSignalSnapshot
}): SessionPayload {
  const scenarioView = mapScenarioForResponse(params.scenario, params.selectedMode)
  const availableModes = scenarioView.availableModes

  return {
    sessionId: params.sessionId,
    scenarioId: params.scenarioId,
    scenario: scenarioView,
    scenarioTitle: params.scenario.title,
    selectedMode: scenarioView.selectedMode,
    availableModes,
    branchLabel: params.signals.branchLabel,
    toneLabel: params.signals.toneLabel,
    paceLabel: params.signals.paceLabel,
    coachHint: params.signals.coachingHint,
    aiCharacter: {
      name: params.selectedMode.character.name,
      role: params.selectedMode.character.role,
      emotionalState: params.aiEmotionalState,
    },
    messages: normalizeMessages(params.messages),
    progress: params.progress,
    score: params.score,
    latestFeedback: params.latestFeedback ?? null,
    summary: params.summary ?? null,
    isComplete: params.isComplete,
  }
}

function getProgressFromMessageCount(messageCount: number): number {
  return Math.min(100, Math.floor((messageCount / 20) * 100))
}

function buildInitialMessages(openingLine: string): Array<{ role: 'user'; content: string }> {
  return [{ role: 'user', content: openingLine }]
}

function buildSessionSummary(score: number, latestFeedback: string, objectives: string): string {
  const headline =
    score >= 85
      ? 'Strong rehearsal.'
      : score >= 70
        ? 'Solid run with clear room to sharpen.'
        : 'Early rehearsal - the conversation still needs structure.'

  const coachingLine =
    latestFeedback || 'You kept the conversation moving. Re-run it to tighten your opener and the transition into the difficult point.'

  const nextFocus =
    score >= 85
      ? 'Now raise the difficulty with a more resistant version of this scenario.'
      : 'Lead with the core message earlier and keep the conversation anchored to the objective.'

  return `${headline} ${coachingLine} Objective focus: ${objectives}. Next focus: ${nextFocus}`
}

export async function createSession(userId: string, scenarioId: string, modeId?: string) {
  try {
    const scenario = await prisma.scenario.findUnique({
      where: { id: scenarioId },
      include: { aiCharacter: true },
    })

    if (!scenario) {
      throw new Error('Scenario not found')
    }

    const selectedMode = resolveSelectedMode(scenario.title, modeId)
    const scenarioView = mapScenarioForResponse(scenario, selectedMode)
    const openingMessages = buildInitialMessages(selectedMode.openingLine)
    const initialSignals = deriveConversationSignals(openingMessages, selectedMode)

    const session = await prisma.session.create({
      data: {
        id: uuidv4(),
        userId,
        scenarioId,
        selectedModeId: selectedMode.id,
      },
      include: {
        messages: true,
        scenario: { include: { aiCharacter: true } },
      },
    })

    // Generate initial AI message
    const aiMessage = await generateAIResponse(
      openingMessages,
      {
        title: scenario.title,
        context: scenarioView.context,
        objectives: scenarioView.objectives,
      },
      {
        name: selectedMode.character.name,
        role: selectedMode.character.role,
        personality: selectedMode.character.personality,
        responseStyle: selectedMode.character.responseStyle,
        defaultEmotion: selectedMode.character.defaultEmotion,
      },
      selectedMode,
      initialSignals
    )

    // Save initial message
    const initialMessage = await prisma.message.create({
      data: {
        id: uuidv4(),
        sessionId: session.id,
        role: 'AI',
        content: aiMessage.content,
        emotionalState: aiMessage.emotionalState,
      },
    })

    return {
      ...buildSessionPayload({
        sessionId: session.id,
        scenarioId: scenario.id,
        scenario,
        selectedMode,
        messages: [initialMessage],
        progress: 10,
        latestFeedback: null,
        summary: null,
        isComplete: false,
        aiEmotionalState: aiMessage.emotionalState,
        signals: initialSignals,
      }),
    }
  } catch (error) {
    logger.error('Create session error:', error)
    throw error
  }
}

export async function addMessageToSession(sessionId: string, userMessage: string) {
  try {
    // Save user message
    await prisma.message.create({
      data: {
        id: uuidv4(),
        sessionId,
        role: 'USER',
        content: userMessage,
      },
    })

    // Get conversation history
    const messages = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { timestamp: 'asc' },
    })

    // Get session details
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { scenario: { include: { aiCharacter: true } } },
    })

    if (!session) {
      throw new Error('Session not found')
    }

    const selectedMode = resolveSelectedMode(session.scenario.title, session.selectedModeId || undefined)
    const scenarioView = mapScenarioForResponse(session.scenario, selectedMode)

    // Convert to AI API format
    const conversationMessages = messages.map(msg => ({
      role: (msg.role === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: msg.content,
    }))

    const conversationSignals = deriveConversationSignals(messages as any, selectedMode)

    // Generate AI response
    const aiResponse = await generateAIResponse(
      conversationMessages,
      {
        title: session.scenario.title,
        context: scenarioView.context,
        objectives: scenarioView.objectives,
      },
      {
        name: selectedMode.character.name,
        role: selectedMode.character.role,
        personality: selectedMode.character.personality,
        responseStyle: selectedMode.character.responseStyle,
        defaultEmotion: selectedMode.character.defaultEmotion,
      },
      selectedMode,
      conversationSignals
    )

    // Generate feedback
    const feedback = await generateFeedback(
      userMessage,
      aiResponse.content,
      scenarioView.objectives,
      conversationSignals
    )

    // Save AI message with feedback
    const aiMessage = await prisma.message.create({
      data: {
        id: uuidv4(),
        sessionId,
        role: 'AI',
        content: aiResponse.content,
        emotionalState: aiResponse.emotionalState,
        feedback,
      },
    })

    // Update session progress
    const newProgress = getProgressFromMessageCount(messages.length)
    
    // Check if conversation should end
    const isComplete = newProgress >= 80
    const latestFeedback = (aiMessage.feedback || '').trim()

    if (isComplete) {
      const score = calculateScore(messages)
      const summary = buildSessionSummary(score, latestFeedback, scenarioView.objectives)
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          score,
          progress: 100,
          completedAt: new Date(),
          feedback: summary,
        },
      })

      // Update user progress
      await updateUserProgress(session.userId, session.scenarioId, score)
    } else {
      await prisma.session.update({
        where: { id: sessionId },
        data: { progress: newProgress },
      })
    }

    // Get updated session
    const updatedSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { messages: true, scenario: { include: { aiCharacter: true } } },
    })

    return buildSessionPayload({
      sessionId,
      scenarioId: session.scenarioId,
      scenario: updatedSession?.scenario || session.scenario,
      selectedMode,
      messages: updatedSession?.messages || messages,
      progress: updatedSession?.progress || 0,
      score: updatedSession?.score ?? undefined,
      latestFeedback,
      summary: updatedSession?.feedback || null,
      isComplete: updatedSession?.status === 'COMPLETED',
      aiEmotionalState: aiResponse.emotionalState,
      signals: conversationSignals,
    })
  } catch (error) {
    logger.error('Add message error:', error)
    throw error
  }
}

export async function restartSession(sessionId: string, modeId?: string) {
  try {
    const currentSession = await prisma.session.findUnique({
      where: { id: sessionId },
      select: {
        userId: true,
        scenarioId: true,
        selectedModeId: true,
      },
    })

    if (!currentSession) {
      throw new Error('Session not found')
    }

    return await createSession(currentSession.userId, currentSession.scenarioId, modeId || currentSession.selectedModeId || undefined)
  } catch (error) {
    logger.error('Restart session error:', error)
    throw error
  }
}

export async function rewindSession(sessionId: string, steps = 1) {
  try {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { messages: true, scenario: { include: { aiCharacter: true } } },
    })

    if (!session) {
      throw new Error('Session not found')
    }

    const selectedMode = resolveSelectedMode(session.scenario.title, session.selectedModeId || undefined)
    const orderedMessages = normalizeMessages(session.messages)
    const deletableCount = Math.min(Math.max(orderedMessages.length - 1, 0), steps * 2)

    if (deletableCount === 0) {
      const signals = deriveConversationSignals(orderedMessages, selectedMode)
      return buildSessionPayload({
        sessionId: session.id,
        scenarioId: session.scenarioId,
        scenario: session.scenario,
        selectedMode,
        messages: orderedMessages,
        progress: session.progress,
        score: session.score ?? undefined,
        latestFeedback: session.feedback || null,
        summary: session.feedback || null,
        isComplete: session.status === 'COMPLETED',
        aiEmotionalState: selectedMode.character.defaultEmotion,
        signals,
      })
    }

    const messagesToDelete = orderedMessages.slice(-deletableCount).map((message) => message.id)

    await prisma.message.deleteMany({
      where: { id: { in: messagesToDelete } },
    })

    const remainingMessages = orderedMessages.slice(0, orderedMessages.length - deletableCount)
    const progress = getProgressFromMessageCount(remainingMessages.length)
    const signals = deriveConversationSignals(remainingMessages, selectedMode)

    await prisma.session.update({
      where: { id: sessionId },
      data: {
        status: 'IN_PROGRESS',
        progress,
        score: null,
        feedback: null,
        completedAt: null,
      },
    })

    const refreshedSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { messages: true, scenario: { include: { aiCharacter: true } } },
    })

    return buildSessionPayload({
      sessionId: session.id,
      scenarioId: session.scenarioId,
      scenario: refreshedSession?.scenario || session.scenario,
      selectedMode,
      messages: refreshedSession?.messages || remainingMessages,
      progress,
      score: undefined,
      latestFeedback: null,
      summary: null,
      isComplete: false,
      aiEmotionalState: selectedMode.character.defaultEmotion,
      signals,
    })
  } catch (error) {
    logger.error('Rewind session error:', error)
    throw error
  }
}

function calculateScore(messages: any[]): number {
  // Simple scoring: based on message count and quality
  const userMessages = messages.filter(m => m.role === 'USER')
  const messageCount = userMessages.length

  if (messageCount === 0) {
    return 0
  }
  
  // Ideal conversation has 4-6 user messages
  let score = Math.min(100, Math.floor((messageCount / 6) * 100))
  
  // Bonus for longer messages (shows more effort)
  const avgLength = userMessages.reduce((sum, m) => sum + m.content.length, 0) / messageCount

  if (avgLength > 100) score += 10
  
  return Math.min(100, score)
}

async function updateUserProgress(userId: string, scenarioId: string, score: number) {
  const existing = await prisma.progress.findUnique({
    where: { userId_scenarioId: { userId, scenarioId } },
  })

  if (existing) {
    const newAverage = (existing.averageScore * existing.totalAttempts + score) /
      (existing.totalAttempts + 1)

    await prisma.progress.update({
      where: { userId_scenarioId: { userId, scenarioId } },
      data: {
        totalAttempts: existing.totalAttempts + 1,
        averageScore: newAverage,
        bestScore: Math.max(existing.bestScore || 0, score),
        lastPracticed: new Date(),
      },
    })
  } else {
    await prisma.progress.create({
      data: {
        userId,
        scenarioId,
        totalAttempts: 1,
        averageScore: score,
        bestScore: score,
      },
    })
  }
}

export async function getSession(sessionId: string) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { messages: true, scenario: { include: { aiCharacter: true } } },
  })

  if (!session) {
    return null
  }

  const selectedMode = resolveSelectedMode(session.scenario.title, session.selectedModeId || undefined)
  const orderedMessages = normalizeMessages(session.messages)
  const latestAiMessage = [...orderedMessages].reverse().find((message) => message.role === 'AI')
  const signals = deriveConversationSignals(orderedMessages, selectedMode)

  return buildSessionPayload({
    sessionId: session.id,
    scenarioId: session.scenarioId,
    scenario: session.scenario,
    selectedMode,
    messages: orderedMessages,
    progress: session.progress,
    score: session.score ?? undefined,
    latestFeedback: latestAiMessage?.feedback || session.feedback || null,
    summary: session.feedback || null,
    isComplete: session.status === 'COMPLETED',
    aiEmotionalState: latestAiMessage?.emotionalState || selectedMode.character.defaultEmotion || session.scenario.aiCharacter.defaultEmotion,
    signals,
  })
}

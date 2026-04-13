import { ConversationMessageLike, deriveConversationSignals } from './conversation'
import { ConversationModeDefinition, getConversationMode, getConversationModesForScenario } from '../data/conversationModes'
import {
  CompetencyKey,
  competencyDefinitions,
  getScenarioCategoryWeights,
  skillKeywords,
  ScenarioCategoryWeights,
} from '../data/competencies'

type SessionLike = {
  id: string
  scenarioId: string
  selectedModeId: string | null
  status: string
  score: number | null
  progress: number
  startedAt: Date
  completedAt: Date | null
  updatedAt: Date
  messages: Array<{
    id: string
    role: string
    content: string
    timestamp: Date
    emotionalState?: string | null
    feedback?: string | null
  }>
  scenario: {
    id: string
    title: string
    description: string
    category: string
    difficulty: string
    estimatedTime: number
  }
}

export interface SkillInsight {
  key: CompetencyKey
  label: string
  score: number
  trend: 'up' | 'down' | 'flat'
  delta: number
  description: string
  guidance: string
  weakestScenario?: string
}

export interface PracticeRecommendation {
  scenarioId: string
  scenarioName: string
  category: string
  difficulty: string
  estimatedTime: number
  priority: number
  reason: string
  recommendedModeId?: string
  recommendedModeLabel?: string
  currentAverageScore: number
  totalAttempts: number
}

export interface ScenarioComparison {
  scenarioId: string
  scenarioName: string
  latestScore: number
  previousScore: number
  deltaScore: number
  latestBranchLabel: string
  previousBranchLabel: string
  takeaway: string
}

export interface ProgressInsights {
  skillBreakdown: SkillInsight[]
  recommendedPracticeQueue: PracticeRecommendation[]
  scenarioComparisons: ScenarioComparison[]
  improvementThemes: string[]
  weakestSkill: CompetencyKey
}

const levelMap: Record<'low' | 'medium' | 'high', number> = {
  low: 45,
  medium: 70,
  high: 90,
}

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)))
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function countOccurrences(text: string, keywords: string[]) {
  return keywords.reduce((count, keyword) => {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const matches = text.match(new RegExp(escaped, 'g'))
    return count + (matches ? matches.length : 0)
  }, 0)
}

function analyzeConversation(session: SessionLike) {
  const selectedMode = getConversationMode(session.scenario.title, session.selectedModeId || undefined)
  const messages: ConversationMessageLike[] = session.messages.map((message) => ({
    role: message.role,
    content: message.content,
  }))
  const signals = deriveConversationSignals(messages, selectedMode)
  const userMessages = session.messages.filter((message) => message.role.toUpperCase() === 'USER')
  const combinedUserText = userMessages.map((message) => message.content.toLowerCase()).join(' ')
  const questionCount = userMessages.reduce((sum, message) => sum + (message.content.match(/\?/g) || []).length, 0)
  const averageLength = average(userMessages.map((message) => message.content.length))
  const turnCount = userMessages.length
  const overallScore = session.score ?? session.progress
  const directWords = countOccurrences(combinedUserText, skillKeywords.clarity)
  const empathyWords = countOccurrences(combinedUserText, skillKeywords.empathy)
  const listeningWords = countOccurrences(combinedUserText, skillKeywords.listening)
  const confidenceWords = countOccurrences(combinedUserText, skillKeywords.confidence)

  const empathy = clamp(
    levelMap[signals.empathyLevel] + empathyWords * 3 + (signals.toneLabel.includes('empathetic') ? 4 : 0) - (signals.branchLabel === 'pressure and pushback' ? 8 : 0)
  )
  const clarity = clamp(
    levelMap[signals.directnessLevel] + directWords * 2 + (averageLength >= 45 && averageLength <= 140 ? 5 : -3) - (signals.paceLabel === 'rushed' ? 6 : 0)
  )
  const listening = clamp(
    50 + questionCount * 5 + listeningWords * 3 + (signals.empathyLevel === 'high' ? 8 : signals.empathyLevel === 'medium' ? 4 : 0) - (signals.directnessLevel === 'high' ? 6 : 0)
  )
  const structure = clamp(
    60 + (session.status === 'COMPLETED' ? 8 : 0) + (turnCount >= 4 && turnCount <= 7 ? 10 : -4) + (signals.branchLabel === 'stuck' ? -10 : 0) + (signals.paceLabel === 'measured' ? 6 : 0)
  )
  const confidence = clamp(
    45 + overallScore * 0.35 + confidenceWords * 2 + (signals.branchLabel === 'rebuilding trust' || signals.branchLabel === 'repair' ? 6 : 0) - (signals.branchLabel === 'pressure and pushback' ? 4 : 0)
  )

  return {
    selectedMode,
    signals,
    userMessages,
    combinedUserText,
    questionCount,
    averageLength,
    scores: {
      empathy,
      clarity,
      listening,
      structure,
      confidence,
    },
  }
}

function scoreTrend(latest: number[], previous: number[]) {
  const latestAverage = average(latest)
  const previousAverage = average(previous)
  const delta = latestAverage - previousAverage
  const trend: 'up' | 'down' | 'flat' = delta > 4 ? 'up' : delta < -4 ? 'down' : 'flat'

  return {
    delta,
    trend,
  }
}

function scoreModeForSkill(mode: ConversationModeDefinition, skill: CompetencyKey) {
  const modeText = `${mode.label} ${mode.description} ${mode.branchLabel} ${mode.coachHint} ${mode.openingLine}`.toLowerCase()
  return countOccurrences(modeText, skillKeywords[skill])
}

function chooseRecommendedMode(scenarioTitle: string, skill: CompetencyKey) {
  const modes = getConversationModesForScenario(scenarioTitle)
  if (modes.length === 0) {
    return undefined
  }

  const best = [...modes].sort((first, second) => scoreModeForSkill(second, skill) - scoreModeForSkill(first, skill))[0]
  return best?.id
}

function getSkillWeight(categoryWeights: ScenarioCategoryWeights, skill: CompetencyKey) {
  return categoryWeights[skill] || 0.2
}

function buildSkillFocusReason(skill: SkillInsight, scenarioCategory: string, progressScore: number) {
  if (progressScore < 50) {
    return `${skill.label} is the clearest growth edge right now, and this scenario category puts that skill under pressure.`
  }

  if (skill.delta > 0) {
    return `You are improving ${skill.label.toLowerCase()}, but this category will keep reinforcing it if you practice again.`
  }

  return `${skill.label} is still lagging slightly, and this category is designed to stress it.`
}

function buildTakeaway(latest: SessionLike, previous: SessionLike, latestInsight: ReturnType<typeof analyzeConversation>, previousInsight: ReturnType<typeof analyzeConversation>) {
  const scoreDelta = (latest.score ?? latest.progress) - (previous.score ?? previous.progress)
  const branchDelta = latestInsight.signals.branchLabel === previousInsight.signals.branchLabel
    ? 'The conversation branch stayed consistent.'
    : `You moved from ${previousInsight.signals.branchLabel} into ${latestInsight.signals.branchLabel}.`

  if (scoreDelta > 0) {
    return `${branchDelta} The latest attempt improved by ${Math.round(scoreDelta)} points. Keep the same opening and sharpen the transition into the hard point.`
  }

  if (scoreDelta < 0) {
    return `${branchDelta} The latest attempt slipped by ${Math.abs(Math.round(scoreDelta))} points. Slow the setup down and keep the message tighter.`
  }

  return `${branchDelta} The score held steady, so the next gain probably comes from changing your opener or pacing.`
}

export function buildProgressInsights(sessions: SessionLike[], progressRows: Array<{ scenarioId: string; averageScore: number; totalAttempts: number; lastPracticed: Date; scenario: { title: string } }>, scenarios: Array<{ id: string; title: string; description: string; category: string; difficulty: string; estimatedTime: number }>): ProgressInsights {
  const completedSessions = sessions
    .filter((session) => session.status === 'COMPLETED' && session.messages.length > 0)
    .sort((first, second) => new Date(first.completedAt || first.updatedAt).getTime() - new Date(second.completedAt || second.updatedAt).getTime())

  const analyses = completedSessions.map(analyzeConversation)
  const skillKeys: CompetencyKey[] = ['empathy', 'clarity', 'listening', 'structure', 'confidence']

  const skillBreakdown = skillKeys.map((skill, index) => {
    const allScores = analyses.map((analysis) => analysis.scores[skill])
    const latestScores = allScores.slice(-3)
    const previousScores = allScores.slice(-6, -3)
    const trend = scoreTrend(latestScores, previousScores)
    const weakestScenario = progressRows
      .slice()
      .sort((first, second) => first.averageScore - second.averageScore)
      .find((row) => getSkillWeight(getScenarioCategoryWeights(row.scenario.title), skill) >= 0.2)?.scenario.title

    return {
      key: skill,
      label: competencyDefinitions[skill].label,
      score: clamp(average(allScores)),
      trend: trend.trend,
      delta: trend.delta,
      description: competencyDefinitions[skill].description,
      guidance: competencyDefinitions[skill].guidance,
      weakestScenario: index === 0 ? weakestScenario : weakestScenario,
    }
  })

  const weakestSkill = [...skillBreakdown].sort((first, second) => first.score - second.score)[0]?.key || 'confidence'

  const progressByScenario = new Map(progressRows.map((row) => [row.scenarioId, row]))
  const scenarioCandidates = scenarios.map((scenario) => {
    const progressRow = progressByScenario.get(scenario.id)
    const categoryWeights = getScenarioCategoryWeights(scenario.category)
    const relevance = getSkillWeight(categoryWeights, weakestSkill)
    const averageScore = progressRow?.averageScore ?? 45
    const attempts = progressRow?.totalAttempts ?? 0
    const recencyDays = progressRow
      ? Math.max(0, Math.round((Date.now() - new Date(progressRow.lastPracticed).getTime()) / (1000 * 60 * 60 * 24)))
      : 99
    const priority = clamp((100 - averageScore) * 0.55 + relevance * 40 + (attempts === 0 ? 8 : 0) + Math.min(recencyDays, 30) * 0.35)
    const modeId = chooseRecommendedMode(scenario.title, weakestSkill)
    const mode = getConversationModesForScenario(scenario.title).find((item) => item.id === modeId)
    const reason = buildSkillFocusReason(skillBreakdown.find((item) => item.key === weakestSkill) || skillBreakdown[0], scenario.category, averageScore)

    return {
      scenarioId: scenario.id,
      scenarioName: scenario.title,
      category: scenario.category,
      difficulty: scenario.difficulty,
      estimatedTime: scenario.estimatedTime,
      priority,
      reason,
      recommendedModeId: mode?.id,
      recommendedModeLabel: mode?.label,
      currentAverageScore: clamp(averageScore),
      totalAttempts: attempts,
    }
  })

  const recommendedPracticeQueue = scenarioCandidates
    .sort((first, second) => second.priority - first.priority)
    .slice(0, 3)

  const scenarioComparisons = Array.from(
    completedSessions.reduce((map, session) => {
      const list = map.get(session.scenarioId) || []
      list.push(session)
      map.set(session.scenarioId, list)
      return map
    }, new Map<string, SessionLike[]>())
  )
    .map(([, scenarioSessions]) => scenarioSessions.sort((first, second) => new Date(first.completedAt || first.updatedAt).getTime() - new Date(second.completedAt || second.updatedAt).getTime()))
    .filter((scenarioSessions) => scenarioSessions.length >= 2)
    .map((scenarioSessions) => {
      const previous = scenarioSessions[scenarioSessions.length - 2]
      const latest = scenarioSessions[scenarioSessions.length - 1]
      const previousAnalysis = analyzeConversation(previous)
      const latestAnalysis = analyzeConversation(latest)
      const latestScore = latest.score ?? latest.progress
      const previousScore = previous.score ?? previous.progress

      return {
        scenarioId: latest.scenarioId,
        scenarioName: latest.scenario.title,
        latestScore: clamp(latestScore),
        previousScore: clamp(previousScore),
        deltaScore: clamp(latestScore - previousScore),
        latestBranchLabel: latestAnalysis.signals.branchLabel,
        previousBranchLabel: previousAnalysis.signals.branchLabel,
        takeaway: buildTakeaway(latest, previous, latestAnalysis, previousAnalysis),
      }
    })
    .sort((first, second) => new Date(sessions.find((session) => session.scenarioId === second.scenarioId)?.updatedAt || 0).getTime() - new Date(sessions.find((session) => session.scenarioId === first.scenarioId)?.updatedAt || 0).getTime())

  const improvementThemes = [
    skillBreakdown[0]?.guidance,
    skillBreakdown[1]?.guidance,
    recommendedPracticeQueue[0]?.reason,
  ].filter(Boolean)

  return {
    skillBreakdown,
    recommendedPracticeQueue,
    scenarioComparisons,
    improvementThemes,
    weakestSkill,
  }
}

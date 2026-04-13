import { ConversationModeDefinition } from '../data/conversationModes'

export interface ConversationMessageLike {
  role: string
  content: string
}

export interface ConversationSignalSnapshot {
  branchLabel: string
  toneLabel: string
  paceLabel: string
  empathyLevel: 'low' | 'medium' | 'high'
  directnessLevel: 'low' | 'medium' | 'high'
  coachingHint: string
}

const empathyWords = [
  'understand',
  'hear you',
  'appreciate',
  'sorry',
  'support',
  'help you',
  'want to listen',
  'what do you need',
  'how can i help',
  'i get it',
]

const directWords = [
  'need to',
  'must',
  'expect',
  'impact',
  'deadline',
  'issue',
  'problem',
  'moving forward',
  'clear',
  'specifically',
]

const pressureWords = [
  'now',
  'right away',
  'this is unacceptable',
  'should have',
  'always',
  'never',
  'why did you',
  'you need to',
]

const repairWords = ['reset', 'repair', 'own', 'acknowledge', 'misread', 'missed', 'wrong']

function countMatches(value: string, words: string[]): number {
  return words.reduce((count, word) => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const matches = value.match(new RegExp(escaped, 'g'))
    return count + (matches ? matches.length : 0)
  }, 0)
}

function normalizeRole(role: string): string {
  return role.toLowerCase()
}

function getLatestUserMessage(messages: ConversationMessageLike[]): string {
  const userMessages = messages.filter((message) => normalizeRole(message.role) === 'user')
  return userMessages[userMessages.length - 1]?.content.toLowerCase() || ''
}

function getCombinedUserText(messages: ConversationMessageLike[]): string {
  return messages
    .filter((message) => normalizeRole(message.role) === 'user')
    .map((message) => message.content.toLowerCase())
    .join(' ')
}

export function deriveConversationSignals(
  messages: ConversationMessageLike[],
  mode: Pick<ConversationModeDefinition, 'branchLabel' | 'coachHint' | 'label'>
): ConversationSignalSnapshot {
  const latestUser = getLatestUserMessage(messages)
  const combinedUserText = getCombinedUserText(messages)
  const userMessages = messages.filter((message) => normalizeRole(message.role) === 'user')
  const latestLength = latestUser.length
  const empathyScore = countMatches(combinedUserText, empathyWords)
  const directnessScore = countMatches(combinedUserText, directWords)
  const pressureScore = countMatches(latestUser, pressureWords)
  const repairScore = countMatches(latestUser, repairWords)
  const questionCount = (latestUser.match(/\?/g) || []).length

  const empathyLevel: ConversationSignalSnapshot['empathyLevel'] =
    empathyScore >= 3 ? 'high' : empathyScore >= 1 ? 'medium' : 'low'

  const directnessLevel: ConversationSignalSnapshot['directnessLevel'] =
    directnessScore >= 3 ? 'high' : directnessScore >= 1 ? 'medium' : 'low'

  let toneLabel = mode.label
  if (empathyLevel === 'high' && directnessLevel !== 'low') {
    toneLabel = 'empathetic and direct'
  } else if (empathyLevel === 'high') {
    toneLabel = 'empathetic'
  } else if (pressureScore >= 2 || directnessLevel === 'high') {
    toneLabel = 'firm and direct'
  } else if (questionCount >= 2) {
    toneLabel = 'curious'
  } else if (latestLength < 40) {
    toneLabel = 'rushed'
  } else {
    toneLabel = 'steady'
  }

  let paceLabel = 'steady'
  if (latestLength < 35) {
    paceLabel = 'fast'
  } else if (latestLength > 160) {
    paceLabel = 'slower'
  } else if (latestLength > 90) {
    paceLabel = 'measured'
  }

  let branchLabel = mode.branchLabel
  if (userMessages.length === 0) {
    branchLabel = 'opening'
  } else if (repairScore > 0 || combinedUserText.includes('i want to reset')) {
    branchLabel = 'repair'
  } else if (empathyLevel === 'high' && directnessLevel !== 'low') {
    branchLabel = 'rebuilding trust'
  } else if (pressureScore >= 2 && empathyLevel === 'low') {
    branchLabel = 'pressure and pushback'
  } else if (questionCount >= 2) {
    branchLabel = 'curious exploration'
  } else if (combinedUserText.includes('you always') || combinedUserText.includes('not my fault')) {
    branchLabel = 'defensive spiral'
  } else if (userMessages.length > 4 && directnessLevel === 'low') {
    branchLabel = 'stuck'
  }

  let coachingHint = mode.coachHint
  if (toneLabel === 'empathetic' || toneLabel === 'empathetic and direct') {
    coachingHint = 'Keep the empathy visible and move one step closer to the hard point.'
  } else if (toneLabel === 'firm and direct') {
    coachingHint = 'State the issue clearly, then pause long enough for the other person to react.'
  } else if (toneLabel === 'rushed') {
    coachingHint = 'Slow the opening down and name the purpose before adding detail.'
  } else if (branchLabel === 'repair') {
    coachingHint = 'You have a chance to reset the conversation. Name what changed and what happens next.'
  }

  return {
    branchLabel,
    toneLabel,
    paceLabel,
    empathyLevel,
    directnessLevel,
    coachingHint,
  }
}

export function buildSignalPromptSection(signals: ConversationSignalSnapshot): string {
  return `Current branch: ${signals.branchLabel}
Manager tone: ${signals.toneLabel}
Conversation pace: ${signals.paceLabel}
Empathy level: ${signals.empathyLevel}
Directness level: ${signals.directnessLevel}
Coach hint: ${signals.coachingHint}`
}

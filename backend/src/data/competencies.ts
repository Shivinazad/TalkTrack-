export type CompetencyKey = 'empathy' | 'clarity' | 'listening' | 'structure' | 'confidence'

export interface CompetencyDefinition {
  key: CompetencyKey
  label: string
  description: string
  guidance: string
  color: string
}

export interface ScenarioCategoryWeights {
  empathy: number
  clarity: number
  listening: number
  structure: number
  confidence: number
}

export const competencyDefinitions: Record<CompetencyKey, CompetencyDefinition> = {
  empathy: {
    key: 'empathy',
    label: 'Empathy',
    description: 'Shows understanding without losing the message.',
    guidance: 'Acknowledge the emotional reality before moving to the hard point.',
    color: 'from-emerald-500 to-teal-500',
  },
  clarity: {
    key: 'clarity',
    label: 'Clarity',
    description: 'States the issue directly and concretely.',
    guidance: 'Name the problem, the impact, and the expectation in plain language.',
    color: 'from-blue-500 to-cyan-500',
  },
  listening: {
    key: 'listening',
    label: 'Listening',
    description: 'Creates enough space to hear what is underneath the response.',
    guidance: 'Use questions and silence to uncover what the other person is actually worried about.',
    color: 'from-violet-500 to-fuchsia-500',
  },
  structure: {
    key: 'structure',
    label: 'Structure',
    description: 'Keeps the conversation on a clear path.',
    guidance: 'Open, explain, respond, and close with next steps instead of drifting.',
    color: 'from-amber-500 to-orange-500',
  },
  confidence: {
    key: 'confidence',
    label: 'Confidence',
    description: 'Moves the conversation forward without apologizing for the task.',
    guidance: 'Stay calm, avoid over-qualifying, and keep ownership of the conversation.',
    color: 'from-rose-500 to-red-500',
  },
}

const categoryWeights: Record<string, ScenarioCategoryWeights> = {
  'Performance Management': {
    empathy: 0.18,
    clarity: 0.32,
    listening: 0.14,
    structure: 0.24,
    confidence: 0.12,
  },
  Termination: {
    empathy: 0.3,
    clarity: 0.28,
    listening: 0.12,
    structure: 0.2,
    confidence: 0.1,
  },
  'Team Leadership': {
    empathy: 0.26,
    clarity: 0.16,
    listening: 0.3,
    structure: 0.16,
    confidence: 0.12,
  },
  Feedback: {
    empathy: 0.24,
    clarity: 0.3,
    listening: 0.16,
    structure: 0.18,
    confidence: 0.12,
  },
  'Career Development': {
    empathy: 0.18,
    clarity: 0.18,
    listening: 0.3,
    structure: 0.18,
    confidence: 0.16,
  },
}

export function getScenarioCategoryWeights(category: string): ScenarioCategoryWeights {
  return (
    categoryWeights[category] || {
      empathy: 0.2,
      clarity: 0.2,
      listening: 0.2,
      structure: 0.2,
      confidence: 0.2,
    }
  )
}

export const skillKeywords: Record<CompetencyKey, string[]> = {
  empathy: ['understand', 'hear', 'appreciate', 'support', 'care', 'acknowledge', 'sorry', 'empathy', 'respect'],
  clarity: ['clear', 'specific', 'direct', 'impact', 'expect', 'decision', 'boundary', 'fact', 'plain'],
  listening: ['listen', 'question', 'curious', 'understand', 'tell me more', 'help me understand', 'what', 'how', 'why'],
  structure: ['next step', 'plan', 'timeline', 'path', 'close', 'open', 'framework', 'process', 'agenda'],
  confidence: ['confident', 'confidently', 'own', 'decide', 'steady', 'calm', 'firm', 'clear', 'lead'],
}

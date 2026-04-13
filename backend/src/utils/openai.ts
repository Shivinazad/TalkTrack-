import axios from 'axios'
import logger from './logger'
import { ConversationModeDefinition } from '../data/conversationModes'
import { ConversationSignalSnapshot, buildSignalPromptSection } from './conversation'

const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
const AI_MODEL = process.env.AI_MODEL || 'gpt-4'

interface AIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface AIResponse {
  content: string
  emotionalState: string
}

interface AICharacterContext {
  name: string
  role: string
  personality: string
  responseStyle: string
  defaultEmotion?: string
}

export async function generateAIResponse(
  messages: AIMessage[],
  scenario: { title: string; context: string; objectives: string },
  aiCharacter: AICharacterContext,
  mode: ConversationModeDefinition,
  conversationSignals: ConversationSignalSnapshot
): Promise<AIResponse> {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured')
    }

    const systemPrompt = buildSystemPrompt(scenario, aiCharacter, mode, conversationSignals)

    const response = await axios.post(
      `${OPENAI_BASE_URL}/chat/completions`,
      {
        model: AI_MODEL,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: 300,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const rawContent = response.data.choices[0].message.content?.trim() || ''
    const { content, emotionalState } = parseAIResponse(rawContent, aiCharacter)

    return {
      content,
      emotionalState,
    }
  } catch (error) {
    logger.error('AI response generation failed:', error)
    throw error
  }
}

function buildSystemPrompt(
  scenario: { title: string; context: string; objectives: string },
  aiCharacter: AICharacterContext,
  mode: ConversationModeDefinition,
  conversationSignals: ConversationSignalSnapshot
): string {
  return `You are ${aiCharacter.name}, a ${aiCharacter.role} in a workplace conversation.

Scenario: ${scenario.title}
Context: ${scenario.context}
Mode: ${mode.label}
Mode summary: ${mode.description}
Opening energy: ${mode.openingLine}

Your personality: ${aiCharacter.personality}
Response style: ${aiCharacter.responseStyle}

${buildSignalPromptSection(conversationSignals)}

Instructions:
1. Respond realistically as this character would in the scenario
2. Show emotions naturally - defensiveness, uncertainty, sadness, frustration as appropriate
3. Sometimes deflect, ask questions, or get quiet - don't always cooperate
4. Keep responses brief (1-3 sentences) and natural
5. Remember what was said earlier in the conversation
6. Progress the scenario toward resolution
7. Adjust your resistance or openness based on the current branch and manager tone
8. If the manager shows empathy, soften slightly and reveal a bit more context
9. If the manager sounds rushed or overly directive, become more guarded or resistant

After your response, end with the emotional state on a new line in square brackets like [defensive] or [listening] or [sad].`
}

function parseAIResponse(rawContent: string, aiCharacter: AICharacterContext): AIResponse {
  const emotionalStateMatch = rawContent.match(/\s*\[(.*?)\]\s*$/)

  if (emotionalStateMatch) {
    return {
      content: rawContent.replace(/\s*\[(.*?)\]\s*$/, '').trim(),
      emotionalState: emotionalStateMatch[1].trim() || aiCharacter.defaultEmotion || 'neutral',
    }
  }

  return {
    content: rawContent,
    emotionalState: aiCharacter.defaultEmotion || 'neutral',
  }
}

export async function generateFeedback(
  userMessage: string,
  aiResponse: string,
  scenarioObjectives: string,
  conversationSignals?: ConversationSignalSnapshot
): Promise<string> {
  try {
    if (!OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured')
    }

    const response = await axios.post(
      `${OPENAI_BASE_URL}/chat/completions`,
      {
        model: AI_MODEL,
        messages: [
          {
            role: 'system',
            content: conversationSignals
              ? `You are a coaching expert helping managers practice difficult conversations. The current branch is ${conversationSignals.branchLabel}, the manager tone is ${conversationSignals.toneLabel}, and the pace is ${conversationSignals.paceLabel}. Provide brief, actionable feedback on their communication.`
              : `You are a coaching expert helping managers practice difficult conversations. Provide brief, actionable feedback on their communication.`,
          },
          {
            role: 'user',
            content: `Manager said: "${userMessage}"
AI character responded: "${aiResponse}"
Conversation objective: ${scenarioObjectives}
${conversationSignals ? `Current branch: ${conversationSignals.branchLabel}\nTone: ${conversationSignals.toneLabel}\nPace: ${conversationSignals.paceLabel}\n` : ''}

Give 1-2 sentences of constructive coaching feedback on their approach.`,
          },
        ],
        max_tokens: 150,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return response.data.choices[0].message.content
  } catch (error) {
    logger.error('Feedback generation failed:', error)
    throw error
  }
}

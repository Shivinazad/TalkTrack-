'use client'

import { useEffect, useState, useRef } from 'react'
import { useAuthStore } from '@/lib/auth'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import { Send, AlertCircle, CheckCircle2 } from 'lucide-react'

interface Message {
  id: string
  role: string
  content: string
  timestamp: string
  emotionalState?: string
  feedback?: string | null
}

interface SessionData {
  sessionId: string
  scenarioId: string
  scenarioTitle: string
  scenario?: {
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
    selectedMode: {
      id: string
      label: string
      description: string
      branchLabel: string
      coachHint: string
      openingLine: string
      character: {
        name: string
        role: string
        defaultEmotion: string
      }
    }
    availableModes: Array<{
      id: string
      label: string
      description: string
      branchLabel: string
      coachHint: string
      openingLine: string
      character: {
        name: string
        role: string
        defaultEmotion: string
      }
    }>
  }
  selectedMode: {
    id: string
    label: string
    description: string
    branchLabel: string
    coachHint: string
    openingLine: string
    character: {
      name: string
      role: string
      defaultEmotion: string
    }
  }
  availableModes: Array<{
    id: string
    label: string
    description: string
    branchLabel: string
    coachHint: string
    openingLine: string
    character: {
      name: string
      role: string
      defaultEmotion: string
    }
  }>
  branchLabel: string
  toneLabel: string
  paceLabel: string
  coachHint: string
  messages: Message[]
  aiCharacter: {
    name: string
    role: string
    emotionalState: string
  }
  progress: number
  score?: number
  latestFeedback?: string | null
  summary?: string | null
  isComplete: boolean
}

export default function PracticePage() {
  const { token } = useAuthStore()
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const scenarioId = params.id as string
  const initialModeId = searchParams.get('modeId') || undefined
  
  const [session, setSession] = useState<SessionData | null>(null)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSending, setIsSending] = useState(false)
  const [isReplaying, setIsReplaying] = useState(false)
  const [isRewinding, setIsRewinding] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [session?.messages])

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    async function initSession() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/scenarios/${scenarioId}/start`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(initialModeId ? { modeId: initialModeId } : {}),
          }
        )

        if (!response.ok) throw new Error('Failed to start session')
        const data = await response.json()
        setSession(data)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setIsLoading(false)
      }
    }

    initSession()
  }, [scenarioId, token, router, initialModeId])

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || !session) return

    setIsSending(true)
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sessions/${session.sessionId}/message`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: input }),
        }
      )

      if (!response.ok) throw new Error('Failed to send message')
      const updatedSession = await response.json()
      setSession(updatedSession)
      setInput('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsSending(false)
    }
  }

  async function handleRestart(modeId?: string) {
    if (!session || isReplaying || isRewinding) return

    setIsReplaying(true)
    setError('')

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sessions/${session.sessionId}/restart`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ modeId }),
        }
      )

      if (!response.ok) throw new Error('Failed to restart session')
      const restartedSession = await response.json()
      setSession(restartedSession)
      setInput('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsReplaying(false)
    }
  }

  async function handleRewind() {
    if (!session || isReplaying || isRewinding) return

    setIsRewinding(true)
    setError('')

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/sessions/${session.sessionId}/rewind`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ steps: 1 }),
        }
      )

      if (!response.ok) throw new Error('Failed to rewind session')
      const rewoundSession = await response.json()
      setSession(rewoundSession)
      setInput('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsRewinding(false)
    }
  }

  const activeMode = session?.selectedMode || session?.scenario?.selectedMode
  const availableModes = session?.availableModes || session?.scenario?.availableModes || []

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">Initializing practice session...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="card max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Session Error</h2>
          <p className="text-slate-600 mb-6">{error || 'Could not start practice session'}</p>
          <button
            onClick={() => router.push('/scenarios')}
            className="btn-primary w-full"
          >
            Back to Scenarios
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Scenario Brief */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white border-b border-slate-800 px-4 py-6 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs uppercase tracking-[0.2em] text-blue-200">
                Instant rehearsal
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">{session.scenario?.title || session.scenarioTitle}</h1>
              <div className="flex flex-wrap gap-2 text-xs text-slate-300">
                {session.scenario?.difficulty && (
                  <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                    {session.scenario.difficulty.charAt(0).toUpperCase() + session.scenario.difficulty.slice(1).toLowerCase()}
                  </span>
                )}
                {session.scenario?.estimatedTime && (
                  <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                    ~{session.scenario.estimatedTime} min
                  </span>
                )}
                {session.branchLabel && (
                  <span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-blue-100">
                    {session.branchLabel}
                  </span>
                )}
                {session.toneLabel && (
                  <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                    Tone: {session.toneLabel}
                  </span>
                )}
                {session.paceLabel && (
                  <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                    Pace: {session.paceLabel}
                  </span>
                )}
              </div>
              <p className="max-w-3xl text-slate-300 leading-7">
                This AI already knows the scenario. Start the conversation the way you would in real life, then rehearse it again with a sharper opener.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 px-5 py-4 min-w-[180px] text-left md:text-right backdrop-blur-sm">
              <div className="text-3xl font-bold text-white">{Math.round(session.progress)}%</div>
              <p className="text-slate-300 text-sm">Progress</p>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">{session.scenario?.category || 'Scenario'}</p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
              <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200 mb-3">Scenario context</p>
              <p className="text-slate-200 leading-7">{session.scenario?.context || 'The scenario context will appear here.'}</p>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-500/10 border border-blue-400/20 p-5 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200 mb-3">What to rehearse</p>
                <p className="text-slate-100 leading-7">{session.scenario?.objectives || 'The conversation objective will appear here.'}</p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
                <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200 mb-2">Role-player</p>
                <p className="text-lg font-semibold text-white">{session.scenario?.aiCharacter?.name || session.aiCharacter.name}</p>
                <p className="text-sm text-slate-300">{session.scenario?.aiCharacter?.role || session.aiCharacter.role}</p>
                <p className="mt-2 text-xs text-slate-400">
                  Starts {session.scenario?.aiCharacter?.defaultEmotion || session.aiCharacter.emotionalState}
                </p>
                {activeMode && (
                  <div className="mt-4 rounded-xl border border-white/10 bg-black/10 p-4">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200 mb-2">Current mode</p>
                    <p className="text-white font-semibold">{activeMode.label}</p>
                    <p className="text-sm text-slate-300 mt-1">{activeMode.description}</p>
                  </div>
                )}
              </div>
            </div>

            {availableModes.length > 0 && (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-blue-200">Conversation modes</p>
                    <p className="text-sm text-slate-300 mt-1">Switch the same scenario into a different employee archetype instantly.</p>
                  </div>
                  {activeMode?.coachHint && <p className="text-xs text-blue-200 max-w-xl text-right">{activeMode.coachHint}</p>}
                </div>
                <div className="flex flex-wrap gap-3">
                  {availableModes.map((mode) => {
                    const isActiveMode = activeMode?.id === mode.id
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => handleRestart(mode.id)}
                        disabled={isReplaying || isRewinding}
                        className={`rounded-xl border px-4 py-3 text-left transition-all duration-200 ${
                          isActiveMode
                            ? 'border-blue-400 bg-blue-500/20 text-white shadow-lg'
                            : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:border-white/20'
                        }`}
                      >
                        <p className="font-semibold">{mode.label}</p>
                        <p className="mt-1 text-xs text-slate-300 max-w-xs">{mode.branchLabel}</p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {session.messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role.toLowerCase() === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl px-4 py-3 rounded-lg ${
                  message.role.toLowerCase() === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-900 border border-slate-200'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                {message.emotionalState && message.role.toLowerCase() !== 'user' && (
                  <p className="text-xs mt-2 opacity-75">
                    {message.role.toLowerCase() === 'ai' ? '💭' : ''} {message.emotionalState}
                  </p>
                )}
                {message.role.toLowerCase() !== 'user' && message.feedback && (
                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="font-semibold uppercase tracking-[0.2em] text-amber-700 mb-1">Coach note</p>
                    <p className="leading-5">{message.feedback}</p>
                  </div>
                )}
                <span className="text-xs opacity-70 mt-1 block">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-slate-200 px-4 py-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-3">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {session.isComplete && (
            <div className="mb-4 p-5 bg-green-50 border border-green-200 text-green-800 rounded-2xl flex items-start gap-3 shadow-sm">
              <CheckCircle2 size={18} className="flex-shrink-0 mt-1 text-green-600" />
              <div>
                <p className="font-semibold">Practice Complete</p>
                <p className="text-sm mt-1">Score: {session.score}%</p>
                <p className="text-sm mt-3 leading-6 text-green-900">{session.summary || session.latestFeedback || 'You finished the scenario. Re-run it to sharpen your opening, pacing, and empathy.'}</p>
              </div>
            </div>
          )}

          <div className="mb-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRewind}
              disabled={isSending || isRewinding || isReplaying || session.messages.length <= 1}
              className="btn-secondary"
            >
              {isRewinding ? 'Rewinding...' : 'Rewind last turn'}
            </button>
            <button
              type="button"
              onClick={() => handleRestart(activeMode?.id)}
              disabled={isSending || isRewinding || isReplaying}
              className="btn-primary"
            >
              {isReplaying ? 'Restarting...' : 'Replay this mode'}
            </button>
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your response..."
              disabled={isSending || session.isComplete}
              className="input-field flex-1"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim() || session.isComplete}
              className="btn-primary px-4 py-2 flex items-center gap-2"
            >
              <Send size={18} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>

          {session.isComplete && (
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => router.push('/scenarios')}
                className="btn-secondary flex-1"
              >
                Back to Scenarios
              </button>
              <button onClick={() => handleRestart(activeMode?.id)} className="btn-primary flex-1">
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

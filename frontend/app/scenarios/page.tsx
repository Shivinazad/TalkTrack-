'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { Play, BarChart3, Zap, Target, Clock, Trophy, Filter } from 'lucide-react'

interface Scenario {
  id: string
  title: string
  description: string
  category: string
  difficulty: string
  estimatedTime: number
  context: string
  objectives: string
  totalAttempts?: number
  bestScore?: number
  aiCharacter?: {
    name: string
    role: string
    defaultEmotion?: string
  }
  availableModes?: Array<{
    id: string
    label: string
  }>
}

export default function ScenariosPage() {
  const { user, token } = useAuthStore()
  const router = useRouter()
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    async function fetchScenarios() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/scenarios`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setScenarios(data)
        }
      } catch (error) {
        console.error('Failed to fetch scenarios:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchScenarios()
  }, [token, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-blue-200/20 border-t-blue-400 rounded-full mx-auto mb-6"></div>
          <p className="text-blue-200 text-lg">Loading scenarios...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background Decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-10 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-2">Practice Scenarios</h1>
          <p className="text-xl text-blue-200">Choose a scenario and practice difficult conversations with AI-powered role-players</p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/20 transition-all duration-300 font-medium">
            <Filter size={20} />
            All Scenarios
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 rounded-xl border border-emerald-600/30 transition-all duration-300 font-medium">
            <Zap size={20} />
            Beginner
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-amber-600/20 hover:bg-amber-600/30 text-amber-200 rounded-xl border border-amber-600/30 transition-all duration-300 font-medium">
            <Target size={20} />
            Intermediate
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-200 rounded-xl border border-red-600/30 transition-all duration-300 font-medium">
            <Trophy size={20} />
            Advanced
          </button>
        </div>

        {scenarios.length === 0 ? (
          <div className="text-center py-16">
            <BarChart3 className="text-blue-400 mx-auto mb-4" size={64} />
            <p className="text-blue-200 text-xl mb-6">No scenarios available yet</p>
            <Link href="/dashboard" className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors">
              Back to Dashboard
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenarios.map((scenario) => {
              const normalizedDifficulty = scenario.difficulty.toLowerCase()

              const getDifficultyStyles = (difficulty: string) => {
                switch (difficulty) {
                  case 'beginner':
                    return 'bg-gradient-to-br from-emerald-600 to-emerald-700 border-emerald-500/30'
                  case 'intermediate':
                    return 'bg-gradient-to-br from-amber-600 to-amber-700 border-amber-500/30'
                  case 'advanced':
                    return 'bg-gradient-to-br from-red-600 to-red-700 border-red-500/30'
                  default:
                    return 'bg-gradient-to-br from-blue-600 to-blue-700 border-blue-500/30'
                }
              }

              const getBadgeStyles = (difficulty: string) => {
                switch (difficulty) {
                  case 'beginner':
                    return 'bg-emerald-500/30 text-emerald-200'
                  case 'intermediate':
                    return 'bg-amber-500/30 text-amber-200'
                  case 'advanced':
                    return 'bg-red-500/30 text-red-200'
                  default:
                    return 'bg-blue-500/30 text-blue-200'
                }
              }

              const difficultyLabel =
                normalizedDifficulty.charAt(0).toUpperCase() + normalizedDifficulty.slice(1)

              return (
                <Link key={scenario.id} href={`/practice/${scenario.id}`}>
                  <div className={`group h-full ${getDifficultyStyles(normalizedDifficulty)} rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border backdrop-blur relative overflow-hidden hover:scale-105`}>
                    {/* Card Background Glow */}
                    <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                    
                    <div className="relative z-10 space-y-6">
                      {/* Badge & Title */}
                      <div>
                        <span className={`inline-block px-4 py-2 ${getBadgeStyles(normalizedDifficulty)} rounded-lg text-sm font-semibold mb-3 backdrop-blur-sm border border-white/10`}>
                          {difficultyLabel}
                        </span>
                        <h2 className="text-2xl font-bold text-white group-hover:text-blue-100 transition-colors">{scenario.title}</h2>
                      </div>

                      {/* Description */}
                      <p className="text-white/80 group-hover:text-white transition-colors">{scenario.description}</p>

                      {/* Scenario Context */}
                      <div className="space-y-3 rounded-xl bg-white/10 p-4 border border-white/10 backdrop-blur-sm">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-1">What’s happening</p>
                          <p className="text-sm text-white/85 leading-6">{scenario.context}</p>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-1">What you’ll rehearse</p>
                          <p className="text-sm text-white/85 leading-6">{scenario.objectives}</p>
                        </div>
                      </div>

                      {/* AI Profile */}
                      {scenario.aiCharacter && (
                        <div className="rounded-xl bg-black/10 p-4 border border-white/10">
                          <p className="text-[11px] uppercase tracking-[0.2em] text-white/50 mb-1">Role-player</p>
                          <p className="text-lg font-semibold text-white">{scenario.aiCharacter.name}</p>
                          <p className="text-sm text-white/75">{scenario.aiCharacter.role}</p>
                          {scenario.aiCharacter.defaultEmotion && (
                            <p className="text-xs text-white/60 mt-2">Starts {scenario.aiCharacter.defaultEmotion}</p>
                          )}
                        </div>
                      )}

                      {scenario.availableModes && scenario.availableModes.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 border border-white/10">
                            {scenario.availableModes.length} role-play modes
                          </span>
                          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 border border-white/10">
                            replay ready
                          </span>
                        </div>
                      )}

                      {/* Meta Info */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2 text-white/70 group-hover:text-white/90 transition-colors">
                          <Clock size={16} />
                          ~{scenario.estimatedTime} min
                        </div>
                        <div className="h-6 w-px bg-white/20"></div>
                        <span className="text-white/70 group-hover:text-white/90 transition-colors">{scenario.category}</span>
                      </div>

                      {/* Stats */}
                      {scenario.totalAttempts !== undefined && (
                        <div className="pt-6 border-t border-white/20">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-white/70">
                              {scenario.totalAttempts === 0 ? 'Not started' : `${scenario.totalAttempts} attempts`}
                            </span>
                            {scenario.bestScore !== undefined && scenario.bestScore > 0 && (
                              <span className="font-bold text-white flex items-center gap-1">
                                <Trophy size={16} />
                                {scenario.bestScore}%
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* CTA Button */}
                      <div className="pt-4">
                        <div className="inline-flex items-center gap-2 text-white font-bold group-hover:gap-3 transition-all">
                          <Play size={20} className="group-hover:translate-x-1 transition-transform" />
                          Start Practice
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

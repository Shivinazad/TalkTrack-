'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuthStore } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { BarChart3, TrendingUp, Zap, Award, Target, Flame, ArrowRight } from 'lucide-react'

interface ScenarioProgress {
  scenarioId: string
  scenarioName: string
  totalAttempts: number
  averageScore: number
  lastPracticed: string
}

interface SkillInsight {
  key: string
  label: string
  score: number
  trend: 'up' | 'down' | 'flat'
  delta: number
  description: string
  guidance: string
  weakestScenario?: string
}

interface PracticeRecommendation {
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

interface ScenarioComparison {
  scenarioId: string
  scenarioName: string
  latestScore: number
  previousScore: number
  deltaScore: number
  latestBranchLabel: string
  previousBranchLabel: string
  takeaway: string
}

interface DashboardData {
  totalSessions: number
  completedSessions: number
  averageScore: number
  favoriteScenario: string
  recentProgress: ScenarioProgress[]
  skillBreakdown: SkillInsight[]
  recommendedPracticeQueue: PracticeRecommendation[]
  scenarioComparisons: ScenarioComparison[]
  improvementThemes: string[]
  weakestSkill: string
}

export default function DashboardPage() {
  const { user, token } = useAuthStore()
  const router = useRouter()
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    async function fetchDashboard() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/progress`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setDashboard(data)
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboard()
  }, [token, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const focusRecommendation = dashboard?.recommendedPracticeQueue?.[0] || null
  const topComparison = dashboard?.scenarioComparisons?.[0] || null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background Decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold text-white mb-2">Welcome back, {user?.name}!</h1>
          <p className="text-xl text-blue-200">Track your progress and master difficult conversations</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <div className="group bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-blue-500/30 backdrop-blur">
            <div className="flex items-center justify-between mb-4">
              <Zap className="text-blue-200" size={28} />
              <span className="text-blue-200 text-sm font-medium">Total Sessions</span>
            </div>
            <p className="text-5xl font-bold text-white">{dashboard?.totalSessions || 0}</p>
            <p className="text-blue-200 text-sm mt-2">Keep up the momentum</p>
          </div>

          <div className="group bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-emerald-500/30 backdrop-blur">
            <div className="flex items-center justify-between mb-4">
              <TrendingUp className="text-emerald-200" size={28} />
              <span className="text-emerald-200 text-sm font-medium">Average Score</span>
            </div>
            <p className="text-5xl font-bold text-white">{dashboard?.averageScore ? Math.round(dashboard.averageScore) : 0}%</p>
            <p className="text-emerald-200 text-sm mt-2">Your performance level</p>
          </div>

          <div className="group bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-purple-500/30 backdrop-blur">
            <div className="flex items-center justify-between mb-4">
              <Target className="text-purple-200" size={28} />
              <span className="text-purple-200 text-sm font-medium">Favorite Scenario</span>
            </div>
            <p className="text-2xl font-bold text-white truncate">{dashboard?.favoriteScenario || '-'}</p>
            <p className="text-purple-200 text-sm mt-2">Your go-to practice</p>
          </div>

          <div className="group bg-gradient-to-br from-amber-600 to-amber-700 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-amber-500/30 backdrop-blur">
            <div className="flex items-center justify-between mb-4">
              <Flame className="text-amber-200" size={28} />
              <span className="text-amber-200 text-sm font-medium">Completed Sessions</span>
            </div>
            <p className="text-5xl font-bold text-white">{dashboard?.completedSessions || 0}</p>
            <p className="text-amber-200 text-sm mt-2">Rehearsals finished</p>
          </div>
        </div>

        {dashboard?.skillBreakdown && dashboard.skillBreakdown.length > 0 && (
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md p-6 shadow-xl">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Skill map</p>
                <h2 className="text-2xl font-bold text-white mt-2">What you are building right now</h2>
                <p className="text-blue-200 mt-2 max-w-2xl">
                  The system is now tracking manager competencies instead of only a score. Use this to see where the next session should push.
                </p>
              </div>
              {dashboard.weakestSkill && (
                <div className="rounded-2xl bg-white/10 border border-white/10 px-5 py-4 text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-blue-200">Weakest skill</p>
                  <div className="mt-2 text-2xl font-bold text-white capitalize">{dashboard.weakestSkill}</div>
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {dashboard.skillBreakdown.map((skill) => {
                const deltaColor = skill.trend === 'up' ? 'text-emerald-200' : skill.trend === 'down' ? 'text-rose-200' : 'text-slate-300'
                const deltaLabel = skill.trend === 'up' ? `+${Math.round(skill.delta)}` : skill.trend === 'down' ? `-${Math.abs(Math.round(skill.delta))}` : '0'

                return (
                  <div key={skill.key} className="rounded-2xl bg-slate-950/30 border border-white/10 p-5">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{skill.label}</h3>
                        <p className="text-sm text-slate-300 mt-1">{skill.description}</p>
                      </div>
                      <div className={`text-right ${deltaColor}`}>
                        <div className="text-sm uppercase tracking-[0.2em]">{skill.trend}</div>
                        <div className="text-xl font-bold">{deltaLabel}</div>
                      </div>
                    </div>

                    <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/10">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                        style={{ width: `${skill.score}%` }}
                      ></div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                      <span>{skill.score}%</span>
                      {skill.weakestScenario ? <span>Shows up in {skill.weakestScenario}</span> : <span>Cross-session average</span>}
                    </div>

                    <p className="mt-3 text-sm text-blue-200 leading-6">{skill.guidance}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {focusRecommendation && (
          <div className="mb-8 rounded-2xl border border-blue-400/20 bg-gradient-to-br from-blue-500/15 via-slate-900/80 to-slate-900 backdrop-blur-md p-6 shadow-xl">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3 max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Recommended practice queue</p>
                <h2 className="text-2xl font-bold text-white">Next session to run</h2>
                <p className="text-blue-200 leading-7">
                  This recommendation balances your weakest competency, the scenario difficulty, and how often you have already practiced it.
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-white/80">
                  <span className="rounded-full bg-white/10 border border-white/10 px-3 py-1">{focusRecommendation.category}</span>
                  <span className="rounded-full bg-white/10 border border-white/10 px-3 py-1">{focusRecommendation.difficulty}</span>
                  <span className="rounded-full bg-white/10 border border-white/10 px-3 py-1">{focusRecommendation.totalAttempts} attempts</span>
                  <span className="rounded-full bg-white/10 border border-white/10 px-3 py-1">{Math.round(focusRecommendation.currentAverageScore)}% avg</span>
                </div>
                <p className="text-slate-200 leading-7">{focusRecommendation.reason}</p>
              </div>

              <div className="rounded-2xl bg-white/10 border border-white/10 p-5 min-w-[240px]">
                <div className="text-sm uppercase tracking-[0.2em] text-blue-200">Start here</div>
                <h3 className="mt-2 text-2xl font-bold text-white">{focusRecommendation.scenarioName}</h3>
                {focusRecommendation.recommendedModeLabel && (
                  <p className="mt-2 text-sm text-blue-100">Mode: {focusRecommendation.recommendedModeLabel}</p>
                )}
                <Link
                  href={`/practice/${focusRecommendation.scenarioId}${focusRecommendation.recommendedModeId ? `?modeId=${focusRecommendation.recommendedModeId}` : ''}`}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                >
                  Practice now
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        )}

        {topComparison && (
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Attempt comparison</p>
                <h2 className="text-2xl font-bold text-white mt-2">Latest run vs previous run</h2>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/10 px-5 py-4 text-center min-w-[120px]">
                <div className={`text-4xl font-bold ${topComparison.deltaScore >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {topComparison.deltaScore >= 0 ? '+' : ''}{Math.round(topComparison.deltaScore)}
                </div>
                <p className="text-xs uppercase tracking-[0.2em] text-blue-200 mt-2">Score delta</p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl bg-slate-950/30 border border-white/10 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-blue-200">Latest attempt</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{topComparison.scenarioName}</h3>
                <p className="text-sm text-slate-300 mt-2">Score: {topComparison.latestScore}%</p>
                <p className="text-sm text-slate-300 mt-2">Branch: {topComparison.latestBranchLabel}</p>
              </div>

              <div className="rounded-2xl bg-slate-950/30 border border-white/10 p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-blue-200">Previous attempt</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{topComparison.scenarioName}</h3>
                <p className="text-sm text-slate-300 mt-2">Score: {topComparison.previousScore}%</p>
                <p className="text-sm text-slate-300 mt-2">Branch: {topComparison.previousBranchLabel}</p>
              </div>
            </div>

            <p className="mt-4 text-blue-100 leading-7">{topComparison.takeaway}</p>
          </div>
        )}

        {dashboard?.improvementThemes && dashboard.improvementThemes.length > 0 && (
          <div className="mb-8 rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md p-6 shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Coaching themes</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {dashboard.improvementThemes.map((theme, index) => (
                <span key={`${theme}-${index}`} className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-white/85">
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Recent Progress */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-8 shadow-xl mb-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="text-blue-400" size={28} />
                Recent Progress
              </h2>
            </div>
            <Link href="/scenarios" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
              View All →
            </Link>
          </div>
          
          {dashboard?.recentProgress && dashboard.recentProgress.length > 0 ? (
            <div className="space-y-4">
              {dashboard.recentProgress.map((progress, idx) => (
                <div key={idx} className="bg-white/5 rounded-xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">{progress.scenarioName}</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium px-4 py-2 bg-blue-500/30 text-blue-200 rounded-full border border-blue-500/50">
                        {Math.round(progress.averageScore)}%
                      </span>
                      <Award className="text-amber-400" size={20} />
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-blue-200 mb-4">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold">{progress.totalAttempts}</span> attempts
                    </span>
                    <span className="flex items-center gap-2">
                      Last: {new Date(progress.lastPracticed).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden border border-white/20">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${progress.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Zap className="text-blue-400 mx-auto mb-4" size={48} />
              <p className="text-blue-200 text-lg mb-6">No practice sessions yet</p>
              <Link href="/scenarios" className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors">
                Start Your First Session
              </Link>
            </div>
          )}
        </div>

        {/* CTA Button */}
        <div className="flex gap-4 justify-center">
          <Link href="/scenarios" className="px-12 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-lg">
            Continue Practice
          </Link>
          <Link href="/" className="px-12 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl border border-white/20 transition-all duration-300 text-lg">
            View Scenarios
          </Link>
        </div>
      </div>
    </div>
  )
}

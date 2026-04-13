'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/lib/auth'
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  FolderKanban,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react'

interface ScenarioOption {
  id: string
  title: string
  description: string
  category: string
  difficulty: string
  estimatedTime: number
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

interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  sessions: number
  completedSessions: number
  averageScore: number
  lastActiveAt: string | null
}

interface CohortSummary {
  id: string
  name: string
  focusArea: string
  description: string | null
  memberCount: number
  memberNames: string[]
  averageScore: number
  packCount: number
  scenarioPackNames: string[]
}

interface ScenarioPackSummary {
  id: string
  name: string
  description: string
  targetAudience: string
  scenarioIds: string[]
  scenarioTitles: string[]
  assignedManagers: number
  launchStatus: string
  cohortId: string | null
  cohortName: string | null
}

interface RecentSession {
  id: string
  managerName: string
  scenarioName: string
  score: number
  completedAt: string | null
  modeLabel: string
  branchLabel: string
  toneLabel: string
}

interface OrganizationOverview {
  organization: {
    id: string
    name: string
    slug: string
    industry: string
    plan: string
    createdAt: string
    updatedAt: string
  } | null
  setupRequired: boolean
  metrics: {
    memberCount: number
    activeManagers: number
    averageScore: number
    completionRate: number
    totalSessions: number
    cohortCount: number
    scenarioPackCount: number
    coveragePercent: number
    lastPracticeAt: string | null
  }
  teamMembers: TeamMember[]
  cohorts: CohortSummary[]
  scenarioPacks: ScenarioPackSummary[]
  recentSessions: RecentSession[]
  skillBreakdown: SkillInsight[]
  recommendedPracticeQueue: PracticeRecommendation[]
  scenarioComparisons: ScenarioComparison[]
  improvementThemes: string[]
  weakestSkill: string | null
  recommendedActions: string[]
  availableScenarios: ScenarioOption[]
}

const emptySetupForm = {
  name: '',
  slug: '',
  industry: 'Technology',
  plan: 'TEAM',
}

export default function EnterprisePage() {
  const { user, token } = useAuthStore()
  const router = useRouter()
  const [overview, setOverview] = useState<OrganizationOverview | null>(null)
  const [scenarioLibrary, setScenarioLibrary] = useState<ScenarioOption[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [setupForm, setSetupForm] = useState(emptySetupForm)
  const [cohortForm, setCohortForm] = useState({
    name: '',
    focusArea: '',
    description: '',
  })
  const [packForm, setPackForm] = useState({
    name: '',
    description: '',
    targetAudience: '',
    cohortId: '',
    launchStatus: 'DRAFT',
  })
  const [selectedCohortMembers, setSelectedCohortMembers] = useState<string[]>([])
  const [selectedScenarioIds, setSelectedScenarioIds] = useState<string[]>([])
  const [exportingFormat, setExportingFormat] = useState<'json' | 'csv' | null>(null)

  const availableScenarios = overview?.availableScenarios?.length ? overview.availableScenarios : scenarioLibrary
  const topRecommendation = overview?.recommendedPracticeQueue?.[0] || null

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }

    async function loadWorkspace() {
      setIsLoading(true)
      setError('')

      try {
        const [overviewResponse, scenariosResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/organizations/me`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/scenarios`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        if (overviewResponse.ok) {
          const data = (await overviewResponse.json()) as OrganizationOverview
          setOverview(data)
        } else {
          const data = await overviewResponse.json().catch(() => null)
          setError(data?.error || 'Could not load enterprise workspace')
        }

        if (scenariosResponse.ok) {
          const data = (await scenariosResponse.json()) as ScenarioOption[]
          setScenarioLibrary(data)
        }
      } catch (loadError) {
        setError((loadError as Error).message)
      } finally {
        setIsLoading(false)
      }
    }

    loadWorkspace()
  }, [router, token])

  useEffect(() => {
    if (overview?.cohorts?.length) {
      setPackForm((previous) =>
        previous.cohortId ? previous : { ...previous, cohortId: overview.cohorts[0].id }
      )
    }
  }, [overview?.cohorts])

  useEffect(() => {
    if (overview?.teamMembers?.length && user?.id && selectedCohortMembers.length === 0) {
      setSelectedCohortMembers([user.id])
    }
  }, [overview?.teamMembers, selectedCohortMembers.length, user?.id])

  const handleWorkspaceSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!token) return

    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/organizations/me`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(setupForm),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to create workspace')
      }

      setOverview(data as OrganizationOverview)
      setSuccess('Workspace created. Enterprise training is live.')
      setSetupForm(emptySetupForm)
      setSelectedCohortMembers(user?.id ? [user.id] : [])
    } catch (workspaceError) {
      setError((workspaceError as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCohortSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!token) return

    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/organizations/me/cohorts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...cohortForm,
          memberUserIds: selectedCohortMembers,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to create cohort')
      }

      setOverview(data as OrganizationOverview)
      setSuccess('Cohort created and ready for onboarding.')
      setCohortForm({ name: '', focusArea: '', description: '' })
      setSelectedCohortMembers(user?.id ? [user.id] : [])
    } catch (cohortError) {
      setError((cohortError as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  const handlePackSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!token) return

    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/organizations/me/packs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...packForm,
          cohortId: packForm.cohortId || undefined,
          scenarioIds: selectedScenarioIds,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to create scenario pack')
      }

      setOverview(data as OrganizationOverview)
      setSuccess('Scenario pack created and assigned to the selected cohort.')
      setPackForm({
        name: '',
        description: '',
        targetAudience: '',
        cohortId: data.cohorts?.[0]?.id || '',
        launchStatus: 'DRAFT',
      })
      setSelectedScenarioIds([])
    } catch (packError) {
      setError((packError as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  const toggleCohortMember = (memberId: string) => {
    setSelectedCohortMembers((previous) =>
      previous.includes(memberId)
        ? previous.filter((currentMemberId) => currentMemberId !== memberId)
        : [...previous, memberId]
    )
  }

  const toggleScenarioSelection = (scenarioId: string) => {
    setSelectedScenarioIds((previous) =>
      previous.includes(scenarioId)
        ? previous.filter((currentScenarioId) => currentScenarioId !== scenarioId)
        : [...previous, scenarioId]
    )
  }

  const handleExport = async (format: 'json' | 'csv') => {
    if (!token || !overview?.organization) {
      return
    }

    setExportingFormat(format)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/organizations/me/export?format=${format}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || 'Failed to export report')
      }

      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `talktrack-workspace-report.${format}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(downloadUrl)
      setSuccess(`Exported ${format.toUpperCase()} report.`)
    } catch (exportError) {
      setError((exportError as Error).message)
    } finally {
      setExportingFormat(null)
    }
  }

  const skillTheme = useMemo(() => {
    if (!overview?.weakestSkill) {
      return null
    }

    return overview.skillBreakdown.find((skill) => skill.key === overview.weakestSkill) || null
  }, [overview])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-cyan-200/20 border-t-cyan-400" />
          <p className="text-slate-300">Loading enterprise workspace...</p>
        </div>
      </div>
    )
  }

  if (!token) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-0 top-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute right-0 top-24 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.25em] text-cyan-200">
              Enterprise Layer
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Build the training program, not just the conversation.
            </h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">
              Create workspaces, cluster managers into cohorts, and assign scenario packs that stay tied to the skills your team actually needs.
            </p>
          </div>

          {overview?.organization ? (
            <div className="rounded-3xl border border-white/10 bg-white/5 px-6 py-5 backdrop-blur-md">
              <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Current workspace</div>
              <div className="mt-2 text-2xl font-semibold text-white">{overview.organization.name}</div>
              <div className="mt-1 text-sm text-slate-300">
                {overview.organization.industry} · {overview.organization.plan}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleExport('json')}
                  disabled={exportingFormat !== null}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download size={16} />
                  {exportingFormat === 'json' ? 'Exporting JSON...' : 'Export JSON'}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('csv')}
                  disabled={exportingFormat !== null}
                  className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Download size={16} />
                  {exportingFormat === 'csv' ? 'Exporting CSV...' : 'Export CSV'}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-cyan-400/20 bg-cyan-500/10 px-6 py-5 backdrop-blur-md">
              <div className="text-xs uppercase tracking-[0.25em] text-cyan-200">Setup required</div>
              <div className="mt-2 text-2xl font-semibold text-white">Create your workspace</div>
              <div className="mt-1 text-sm text-cyan-100/80">Connect the team before assigning packs.</div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-5 py-4 text-rose-100">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-5 py-4 text-emerald-100">
            {success}
          </div>
        )}

        {!overview?.organization ? (
          <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <form onSubmit={handleWorkspaceSubmit} className="rounded-3xl border border-white/10 bg-white/[0.08] p-6 shadow-2xl backdrop-blur-md">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-2xl bg-cyan-500/20 p-3 text-cyan-200">
                  <Building2 size={22} />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-white">Create workspace</h2>
                  <p className="text-sm text-slate-300">Establish the company training space and connect your account as the owner.</p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-200">Workspace name</label>
                  <input
                    value={setupForm.name}
                    onChange={(event) => setSetupForm((previous) => ({ ...previous, name: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="Northstar Leadership"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Slug</label>
                  <input
                    value={setupForm.slug}
                    onChange={(event) => setSetupForm((previous) => ({ ...previous, slug: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="northstar-leadership"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Industry</label>
                  <input
                    value={setupForm.industry}
                    onChange={(event) => setSetupForm((previous) => ({ ...previous, industry: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="Healthcare, SaaS, Retail"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-200">Plan</label>
                  <select
                    value={setupForm.plan}
                    onChange={(event) => setSetupForm((previous) => ({ ...previous, plan: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                  >
                    <option value="TEAM">Team</option>
                    <option value="ENTERPRISE">Enterprise</option>
                    <option value="STRATEGIC">Strategic</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus size={18} />
                {isSaving ? 'Creating workspace...' : 'Create workspace'}
              </button>
            </form>

            <div className="space-y-6">
              <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="text-cyan-200" size={22} />
                  <h2 className="text-xl font-semibold text-white">What this unlocks</h2>
                </div>
                <div className="mt-5 space-y-3 text-sm text-slate-300">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">Cohort-based manager onboarding</div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">Custom scenario packs for company-specific situations</div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">Skill benchmarks by team and department</div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">Assignment tracking and replay recommendations</div>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 to-slate-950 p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <ClipboardList className="text-amber-200" size={22} />
                  <h2 className="text-xl font-semibold text-white">Enterprise mindset</h2>
                </div>
                <p className="mt-4 leading-7 text-slate-300">
                  The goal is not just practice volume. The goal is to shape reusable training programs that managers can return to before difficult conversations happen in real life.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard icon={Users} label="Managers" value={overview.metrics.memberCount} accent="from-cyan-500 to-blue-600" helper="Connected to the workspace" />
                <StatCard icon={BadgeCheck} label="Active managers" value={overview.metrics.activeManagers} accent="from-emerald-500 to-teal-500" helper="Practiced in the last 30 days" />
                <StatCard icon={BarChart3} label="Average score" value={`${overview.metrics.averageScore}%`} accent="from-violet-500 to-fuchsia-600" helper="Across completed practice sessions" />
                <StatCard icon={Clock3} label="Completion rate" value={`${overview.metrics.completionRate}%`} accent="from-amber-500 to-orange-500" helper="Practice sessions completed" />
                <StatCard icon={Layers} label="Scenario packs" value={overview.metrics.scenarioPackCount} accent="from-blue-500 to-cyan-400" helper="Assigned training sprints" />
                <StatCard icon={Target} label="Coverage" value={`${overview.metrics.coveragePercent}%`} accent="from-rose-500 to-red-500" helper="Library covered by packs" />
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.25em] text-cyan-200">Recommended next drill</div>
                    <h2 className="mt-2 text-2xl font-semibold text-white">{topRecommendation?.scenarioName || 'Assign the next scenario pack'}</h2>
                  </div>
                  {topRecommendation && (
                    <Link
                      href={`/practice/${topRecommendation.scenarioId}${topRecommendation.recommendedModeId ? `?modeId=${topRecommendation.recommendedModeId}` : ''}`}
                      className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-slate-900 transition hover:bg-cyan-50"
                    >
                      Practice now
                      <ArrowRight size={16} />
                    </Link>
                  )}
                </div>
                {topRecommendation ? (
                  <div className="mt-5 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                    <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-4 text-cyan-50">
                      <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-cyan-100/80">
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">{topRecommendation.category}</span>
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">{topRecommendation.difficulty}</span>
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">{topRecommendation.totalAttempts} attempts</span>
                      </div>
                      <p className="mt-4 leading-7 text-cyan-50/90">{topRecommendation.reason}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                      <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Mode</div>
                      <div className="mt-2 text-xl font-semibold text-white">{topRecommendation.recommendedModeLabel || 'Default mode'}</div>
                      <div className="mt-2 text-sm text-slate-300">{topRecommendation.currentAverageScore}% average score</div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-slate-300">As the workspace grows, this card will point leaders to the best practice to assign next.</p>
                )}
              </div>

              {overview.skillBreakdown.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase tracking-[0.25em] text-cyan-200">Skill map</div>
                      <h2 className="mt-2 text-2xl font-semibold text-white">Where the team is strongest, and where it needs reps</h2>
                    </div>
                    {skillTheme && (
                      <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-right">
                        <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Weakest skill</div>
                        <div className="mt-1 text-lg font-semibold capitalize text-white">{overview.weakestSkill}</div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {overview.skillBreakdown.map((skill) => (
                      <div key={skill.key} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-lg font-semibold text-white">{skill.label}</div>
                            <p className="mt-1 text-sm text-slate-300">{skill.description}</p>
                          </div>
                          <div className={`text-right ${skill.trend === 'up' ? 'text-emerald-300' : skill.trend === 'down' ? 'text-rose-300' : 'text-slate-300'}`}>
                            <div className="text-sm uppercase tracking-[0.2em]">{skill.trend}</div>
                            <div className="text-xl font-bold">{skill.trend === 'up' ? '+' : skill.trend === 'down' ? '-' : ''}{Math.abs(Math.round(skill.delta))}</div>
                          </div>
                        </div>
                        <div className="mt-4 h-2 overflow-hidden rounded-full border border-white/10 bg-white/10">
                          <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" style={{ width: `${skill.score}%` }} />
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
                          <span>{skill.score}%</span>
                          <span>{skill.weakestScenario || 'Cross-session average'}</span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-cyan-100/80">{skill.guidance}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {overview.scenarioComparisons.length > 0 && (
                <div className="rounded-3xl border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase tracking-[0.25em] text-cyan-200">Attempt comparison</div>
                      <h2 className="mt-2 text-2xl font-semibold text-white">Progress across replays</h2>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-right">
                      <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Latest delta</div>
                      <div className={`mt-1 text-2xl font-bold ${overview.scenarioComparisons[0].deltaScore >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {overview.scenarioComparisons[0].deltaScore >= 0 ? '+' : ''}{overview.scenarioComparisons[0].deltaScore}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    {overview.scenarioComparisons.slice(0, 2).map((comparison) => (
                      <div key={comparison.scenarioId} className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <div className="text-lg font-semibold text-white">{comparison.scenarioName}</div>
                            <p className="mt-1 text-sm text-slate-300">Branch moved from {comparison.previousBranchLabel} to {comparison.latestBranchLabel}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Score delta</div>
                            <div className={`text-2xl font-bold ${comparison.deltaScore >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                              {comparison.deltaScore >= 0 ? '+' : ''}{comparison.deltaScore}
                            </div>
                          </div>
                        </div>
                        <p className="mt-4 leading-7 text-slate-200">{comparison.takeaway}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Users className="text-cyan-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Team members</h2>
                </div>
                <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {overview.teamMembers.map((member) => (
                    <div key={member.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-lg font-semibold text-white">{member.name}</div>
                          <p className="text-sm text-slate-300">{member.email}</p>
                        </div>
                        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-200">
                          {member.role}
                        </span>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl bg-white/5 p-3 text-center">
                          <div className="text-xl font-bold text-white">{member.sessions}</div>
                          <div className="text-slate-400">sessions</div>
                        </div>
                        <div className="rounded-2xl bg-white/5 p-3 text-center">
                          <div className="text-xl font-bold text-white">{member.averageScore}%</div>
                          <div className="text-slate-400">average</div>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-slate-400">
                        <span>{member.completedSessions} completed</span>
                        <span>{member.lastActiveAt ? new Date(member.lastActiveAt).toLocaleDateString() : 'No activity yet'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="text-cyan-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Recent sessions</h2>
                </div>
                <div className="mt-6 space-y-4">
                  {overview.recentSessions.length > 0 ? (
                    overview.recentSessions.map((session) => (
                      <div key={session.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                          <div>
                            <div className="text-lg font-semibold text-white">{session.managerName}</div>
                            <div className="text-sm text-slate-300">{session.scenarioName}</div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-200">
                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">{session.modeLabel}</span>
                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">{session.branchLabel}</span>
                              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">Tone: {session.toneLabel}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Score</div>
                            <div className="text-3xl font-bold text-white">{session.score}%</div>
                            <div className="text-sm text-slate-400">{session.completedAt ? new Date(session.completedAt).toLocaleDateString() : 'In progress'}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-5 py-6 text-slate-300">
                      Recent sessions will appear here once the team begins practicing.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6 xl:sticky xl:top-6 xl:self-start">
              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Sparkles className="text-amber-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Recommended actions</h2>
                </div>
                <div className="mt-5 space-y-3">
                  {overview.recommendedActions.map((action) => (
                    <div key={action} className="rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm leading-6 text-slate-200">
                      {action}
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCohortSubmit} className="rounded-3xl border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <UserPlus className="text-cyan-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Create cohort</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-300">Bundle managers around a shared training focus.</p>

                <div className="mt-5 space-y-4">
                  <input
                    value={cohortForm.name}
                    onChange={(event) => setCohortForm((previous) => ({ ...previous, name: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="New Manager Pod"
                    required
                  />
                  <input
                    value={cohortForm.focusArea}
                    onChange={(event) => setCohortForm((previous) => ({ ...previous, focusArea: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="Feedback, performance reviews, conflict"
                    required
                  />
                  <textarea
                    value={cohortForm.description}
                    onChange={(event) => setCohortForm((previous) => ({ ...previous, description: event.target.value }))}
                    className="min-h-[110px] w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="What this cohort is for"
                  />

                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Members</div>
                    <div className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
                      {overview.teamMembers.map((member) => (
                        <label key={member.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition hover:bg-white/10">
                          <div>
                            <div className="font-medium text-white">{member.name}</div>
                            <div className="text-xs text-slate-400">{member.email}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={selectedCohortMembers.includes(member.id)}
                            onChange={() => toggleCohortMember(member.id)}
                            className="h-4 w-4 rounded border-white/20 bg-slate-900 text-cyan-500"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={18} />
                  {isSaving ? 'Creating cohort...' : 'Create cohort'}
                </button>
              </form>

              <div className="rounded-3xl border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <FolderKanban className="text-amber-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Scenario packs</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-300">Create reusable training programs and attach them to a cohort.</p>

                <form onSubmit={handlePackSubmit} className="mt-5 space-y-4">
                  <input
                    value={packForm.name}
                    onChange={(event) => setPackForm((previous) => ({ ...previous, name: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="Manager Foundations Pack"
                    required
                  />
                  <textarea
                    value={packForm.description}
                    onChange={(event) => setPackForm((previous) => ({ ...previous, description: event.target.value }))}
                    className="min-h-[110px] w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="Why this pack exists and what it covers"
                    required
                  />
                  <input
                    value={packForm.targetAudience}
                    onChange={(event) => setPackForm((previous) => ({ ...previous, targetAudience: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                    placeholder="New managers, first-time leads, frontline supervisors"
                    required
                  />
                  <select
                    value={packForm.cohortId}
                    onChange={(event) => setPackForm((previous) => ({ ...previous, cohortId: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                  >
                    <option value="">No cohort selected</option>
                    {overview.cohorts.map((cohort) => (
                      <option key={cohort.id} value={cohort.id}>
                        {cohort.name}
                      </option>
                    ))}
                  </select>

                  <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    <div className="text-xs uppercase tracking-[0.25em] text-slate-400">Scenarios</div>
                    <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
                      {availableScenarios.map((scenario) => (
                        <label key={scenario.id} className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 transition hover:bg-white/10">
                          <div>
                            <div className="font-medium text-white">{scenario.title}</div>
                            <div className="text-xs text-slate-400">{scenario.category} · {scenario.difficulty}</div>
                            <div className="mt-1 text-xs leading-5 text-slate-400">{scenario.description}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={selectedScenarioIds.includes(scenario.id)}
                            onChange={() => toggleScenarioSelection(scenario.id)}
                            className="mt-1 h-4 w-4 rounded border-white/20 bg-slate-900 text-amber-400"
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  <select
                    value={packForm.launchStatus}
                    onChange={(event) => setPackForm((previous) => ({ ...previous, launchStatus: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="ACTIVE">Active</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 font-semibold text-slate-950 transition hover:from-amber-300 hover:to-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Layers size={18} />
                    {isSaving ? 'Creating pack...' : 'Create scenario pack'}
                  </button>
                </form>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Building2 className="text-cyan-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Cohorts</h2>
                </div>
                <div className="mt-5 space-y-4">
                  {overview.cohorts.length > 0 ? (
                    overview.cohorts.map((cohort) => (
                      <div key={cohort.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-lg font-semibold text-white">{cohort.name}</div>
                            <div className="text-sm text-slate-300">{cohort.focusArea}</div>
                          </div>
                          <div className="text-right text-sm text-slate-300">
                            <div>{cohort.memberCount} members</div>
                            <div>{cohort.averageScore}% avg</div>
                          </div>
                        </div>
                        {cohort.description && <p className="mt-3 text-sm leading-6 text-slate-300">{cohort.description}</p>}
                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-200">
                          {cohort.memberNames.slice(0, 4).map((memberName) => (
                            <span key={memberName} className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                              {memberName}
                            </span>
                          ))}
                          {cohort.memberNames.length > 4 && (
                            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">+{cohort.memberNames.length - 4} more</span>
                          )}
                        </div>
                        <div className="mt-4 text-xs uppercase tracking-[0.25em] text-slate-400">
                          Packs: {cohort.packCount} · {cohort.scenarioPackNames.join(' • ') || 'No packs yet'}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-5 py-6 text-slate-300">Create your first cohort to organize onboarding and practice.</p>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/6 p-6 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <Layers className="text-cyan-200" size={20} />
                  <h2 className="text-2xl font-semibold text-white">Scenario packs</h2>
                </div>
                <div className="mt-5 space-y-4">
                  {overview.scenarioPacks.length > 0 ? (
                    overview.scenarioPacks.map((pack) => (
                      <div key={pack.id} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-lg font-semibold text-white">{pack.name}</div>
                            <div className="text-sm text-slate-300">{pack.targetAudience}</div>
                          </div>
                          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-200">
                            {pack.launchStatus}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-300">{pack.description}</p>
                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-200">
                          {pack.scenarioTitles.slice(0, 3).map((title) => (
                            <span key={title} className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
                              {title}
                            </span>
                          ))}
                          {pack.scenarioTitles.length > 3 && (
                            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">+{pack.scenarioTitles.length - 3} more</span>
                          )}
                        </div>
                        <div className="mt-4 text-xs uppercase tracking-[0.25em] text-slate-400">
                          {pack.assignedManagers} managers assigned{pack.cohortName ? ` · Cohort: ${pack.cohortName}` : ''}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-5 py-6 text-slate-300">Build a pack to standardize how managers practice the same important moments.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
  helper,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  accent: string
  helper: string
}) {
  return (
    <div className={`rounded-3xl border border-white/10 bg-gradient-to-br ${accent} p-[1px] shadow-2xl`}>
      <div className="rounded-[22px] bg-slate-950/80 p-5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.25em] text-slate-300">{label}</div>
            <div className="mt-2 text-3xl font-bold text-white">{value}</div>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 text-white">
            <Icon size={22} />
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-300">{helper}</p>
      </div>
    </div>
  )
}

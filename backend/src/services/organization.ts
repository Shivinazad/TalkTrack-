import prisma from '../db'
import logger from '../utils/logger'
import { buildProgressInsights } from '../utils/progressInsights'
import { getConversationMode } from '../data/conversationModes'
import { ConversationMessageLike, deriveConversationSignals } from '../utils/conversation'

interface OrganizationSetupInput {
  name: string
  slug?: string
  industry: string
  plan?: string
}

interface CohortInput {
  name: string
  focusArea: string
  description?: string
  memberUserIds?: string[]
}

interface CohortMemberInput {
  memberUserIds: string[]
}

interface ScenarioPackInput {
  name: string
  description: string
  targetAudience: string
  scenarioIds: string[]
  cohortId?: string
  launchStatus?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'
}

interface OrganizationExportResult {
  filename: string
  contentType: string
  body: string
}

type OrganizationOverviewMember = {
  id: string
  name: string
  email: string
  role: string
  sessions: number
  completedSessions: number
  averageScore: number
  lastActiveAt: Date | null
}

type OrganizationOverviewCohort = {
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

type OrganizationOverviewPack = {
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

type RecentSession = {
  id: string
  managerName: string
  scenarioName: string
  score: number
  completedAt: Date | null
  modeLabel: string
  branchLabel: string
  toneLabel: string
}

export interface OrganizationOverviewResponse {
  organization: {
    id: string
    name: string
    slug: string
    industry: string
    plan: string
    createdAt: Date
    updatedAt: Date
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
    lastPracticeAt: Date | null
  }
  teamMembers: OrganizationOverviewMember[]
  cohorts: OrganizationOverviewCohort[]
  scenarioPacks: OrganizationOverviewPack[]
  recentSessions: RecentSession[]
  skillBreakdown: ReturnType<typeof buildProgressInsights>['skillBreakdown']
  recommendedPracticeQueue: ReturnType<typeof buildProgressInsights>['recommendedPracticeQueue']
  scenarioComparisons: ReturnType<typeof buildProgressInsights>['scenarioComparisons']
  improvementThemes: string[]
  weakestSkill: ReturnType<typeof buildProgressInsights>['weakestSkill'] | null
  recommendedActions: string[]
  availableScenarios: Array<{
    id: string
    title: string
    description: string
    category: string
    difficulty: string
    estimatedTime: number
  }>
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function dedupe(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)))
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function buildRecentSessionLabel(selectedModeId: string | null, scenarioTitle: string) {
  const mode = getConversationMode(scenarioTitle, selectedModeId || undefined)
  return mode.label
}

async function loadOrganizationBundle(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      organizationId: true,
    },
  })

  if (!user) {
    throw new Error('User not found')
  }

  if (!user.organizationId) {
    return { user, organization: null }
  }

  const [organization, teamMembers, cohorts, scenarioPacks, sessions, progressRows, scenarios] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: user.organizationId },
    }),
    prisma.user.findMany({
      where: { organizationId: user.organizationId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    }),
    prisma.cohort.findMany({
      where: { organizationId: user.organizationId },
      include: { scenarioPacks: { select: { id: true, name: true } } },
    }),
    prisma.scenarioPack.findMany({
      where: { organizationId: user.organizationId },
      include: { cohort: { select: { id: true, name: true } } },
    }),
    prisma.session.findMany({
      where: { user: { organizationId: user.organizationId } },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        scenario: {
          select: {
            id: true,
            title: true,
            description: true,
            category: true,
            difficulty: true,
            estimatedTime: true,
          },
        },
        messages: {
          select: {
            id: true,
            role: true,
            content: true,
            timestamp: true,
            emotionalState: true,
            feedback: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.progress.findMany({
      where: { user: { organizationId: user.organizationId } },
      include: {
        scenario: {
          select: { title: true },
        },
      },
    }),
    prisma.scenario.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        difficulty: true,
        estimatedTime: true,
      },
    }),
  ])

  return {
    user,
    organization,
    teamMembers,
    cohorts,
    scenarioPacks,
    sessions,
    progressRows,
    scenarios,
  }
}

function buildOrgMetrics(
  teamMembers: Array<{ id: string }>,
  sessions: Array<{ user: { id: string }; score: number | null; status: string; updatedAt: Date; completedAt: Date | null }>,
  scenarioPacks: Array<{ scenarioIds: string[] }>,
  scenarios: Array<{ id: string }>
) {
  const completedSessions = sessions.filter((session) => session.status === 'COMPLETED')
  const activeManagers = teamMembers.filter((member) =>
    sessions.some((session) => session.user.id === member.id && new Date(session.updatedAt).getTime() > Date.now() - 1000 * 60 * 60 * 24 * 30)
  ).length

  const coveragePercent = scenarios.length
    ? clamp((dedupe(scenarioPacks.flatMap((pack) => pack.scenarioIds)).length / scenarios.length) * 100)
    : 0

  return {
    memberCount: teamMembers.length,
    activeManagers,
    averageScore: clamp(average(completedSessions.map((session) => session.score ?? 0))),
    completionRate: clamp((completedSessions.length / Math.max(sessions.length, 1)) * 100),
    totalSessions: sessions.length,
    cohortCount: 0,
    scenarioPackCount: scenarioPacks.length,
    coveragePercent,
    lastPracticeAt: sessions[0]?.completedAt || sessions[0]?.updatedAt || null,
  }
}

function buildTeamMembers(
  members: Array<{ id: string; name: string; email: string; role: string; createdAt: Date }>,
  sessions: Array<{ user: { id: string }; score: number | null; status: string; updatedAt: Date; completedAt: Date | null }>
): OrganizationOverviewMember[] {
  return members.map((member) => {
    const memberSessions = sessions.filter((session) => session.user.id === member.id)
    const completed = memberSessions.filter((session) => session.status === 'COMPLETED')
    const lastActiveAt = memberSessions[0]?.completedAt || memberSessions[0]?.updatedAt || null

    return {
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role,
      sessions: memberSessions.length,
      completedSessions: completed.length,
      averageScore: clamp(average(completed.map((session) => session.score ?? 0))),
      lastActiveAt,
    }
  })
}

function buildCohorts(
  cohorts: Array<{ id: string; name: string; focusArea: string; description: string | null; memberUserIds: string[]; scenarioPacks: Array<{ id: string; name: string }> }>,
  sessions: Array<{ user: { id: string; name: string }; score: number | null; status: string }>,
  teamMembers: Array<{ id: string; name: string }>
): OrganizationOverviewCohort[] {
  const nameById = new Map(teamMembers.map((member) => [member.id, member.name]))

  return cohorts.map((cohort) => {
    const cohortSessions = sessions.filter((session) => cohort.memberUserIds.includes(session.user.id))
    const completed = cohortSessions.filter((session) => session.status === 'COMPLETED')

    return {
      id: cohort.id,
      name: cohort.name,
      focusArea: cohort.focusArea,
      description: cohort.description,
      memberCount: cohort.memberUserIds.length,
      memberNames: cohort.memberUserIds.map((memberId) => nameById.get(memberId)).filter(Boolean) as string[],
      averageScore: clamp(average(completed.map((session) => session.score ?? 0))),
      packCount: cohort.scenarioPacks.length,
      scenarioPackNames: cohort.scenarioPacks.map((pack) => pack.name),
    }
  })
}

function buildScenarioPacks(
  packs: Array<{ id: string; name: string; description: string; targetAudience: string; scenarioIds: string[]; assignedManagers: number; launchStatus: string; cohortId: string | null; cohort: { id: string; name: string } | null }>,
  scenarios: Array<{ id: string; title: string }>
): OrganizationOverviewPack[] {
  const scenarioTitleById = new Map(scenarios.map((scenario) => [scenario.id, scenario.title]))

  return packs.map((pack) => ({
    id: pack.id,
    name: pack.name,
    description: pack.description,
    targetAudience: pack.targetAudience,
    scenarioIds: pack.scenarioIds,
    scenarioTitles: pack.scenarioIds.map((scenarioId) => scenarioTitleById.get(scenarioId)).filter(Boolean) as string[],
    assignedManagers: pack.assignedManagers,
    launchStatus: pack.launchStatus,
    cohortId: pack.cohortId,
    cohortName: pack.cohort?.name || null,
  }))
}

function buildRecentSessions(sessions: Array<{ id: string; user: { name: string }; scenario: { title: string }; score: number | null; completedAt: Date | null; selectedModeId?: string | null; messages: Array<{ role: string; content: string; timestamp: Date }> }>): RecentSession[] {
  return sessions.slice(0, 5).map((session) => {
    const mode = getConversationMode(session.scenario.title, session.selectedModeId || undefined)
    const branchMessages: ConversationMessageLike[] = session.messages.map((message) => ({
      role: message.role.toLowerCase() === 'user' ? 'user' : 'assistant',
      content: message.content,
    }))
    const signals = branchMessages.length > 0 ? deriveConversationSignals(branchMessages, mode) : null

    return {
      id: session.id,
      managerName: session.user.name,
      scenarioName: session.scenario.title,
      score: clamp(session.score ?? 0),
      completedAt: session.completedAt,
      modeLabel: mode.label,
      branchLabel: signals?.branchLabel || mode.branchLabel,
      toneLabel: signals?.toneLabel || 'steady',
    }
  })
}

function buildRecommendedActions(
  organizationExists: boolean,
  cohorts: OrganizationOverviewCohort[],
  packs: OrganizationOverviewPack[],
  weakestSkill: string | null,
  recommendedPracticeQueue: Array<{ scenarioName: string; recommendedModeLabel?: string }>
) {
  const actions: string[] = []

  if (!organizationExists) {
    actions.push('Create a workspace and assign your first cohort.')
    return actions
  }

  if (cohorts.length === 0) {
    actions.push('Create a cohort for new managers or a leadership pod.')
  }

  if (packs.length === 0) {
    actions.push('Build a scenario pack to assign the first practice sprint.')
  }

  if (weakestSkill) {
    actions.push(`Run the next practice sprint against ${weakestSkill} to move the entire team faster.`)
  }

  if (recommendedPracticeQueue[0]) {
    actions.push(`Assign ${recommendedPracticeQueue[0].scenarioName} as the next drill${recommendedPracticeQueue[0].recommendedModeLabel ? ` using the ${recommendedPracticeQueue[0].recommendedModeLabel} mode` : ''}.`)
  }

  return actions.slice(0, 4)
}

function escapeCsvValue(value: string | number | boolean | null | undefined) {
  const stringValue = String(value ?? '')

  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }

  return stringValue
}

function buildOrganizationExportCsv(overview: OrganizationOverviewResponse, generatedAt: Date) {
  const rows: string[][] = [
    ['section', 'item', 'value', 'details'],
    [
      'summary',
      'workspace',
      overview.organization?.name || 'Unassigned',
      `${overview.organization?.industry || 'Unknown industry'} · ${overview.organization?.plan || 'Unknown plan'}`,
    ],
    ['summary', 'generatedAt', generatedAt.toISOString(), 'Export timestamp'],
    ['summary', 'memberCount', String(overview.metrics.memberCount), 'Workspace members'],
    ['summary', 'activeManagers', String(overview.metrics.activeManagers), 'Managers active in the last 30 days'],
    ['summary', 'averageScore', `${overview.metrics.averageScore}%`, 'Average completed-session score'],
    ['summary', 'completionRate', `${overview.metrics.completionRate}%`, 'Completed sessions divided by total sessions'],
    ['summary', 'totalSessions', String(overview.metrics.totalSessions), 'Total sessions in workspace'],
    ['summary', 'cohortCount', String(overview.metrics.cohortCount), 'Cohorts in the workspace'],
    ['summary', 'scenarioPackCount', String(overview.metrics.scenarioPackCount), 'Scenario packs created'],
    ['summary', 'coveragePercent', `${overview.metrics.coveragePercent}%`, 'Scenario library coverage by packs'],
  ]

  if (overview.metrics.lastPracticeAt) {
    rows.push(['summary', 'lastPracticeAt', overview.metrics.lastPracticeAt.toISOString(), 'Most recent practice time'])
  }

  for (const member of overview.teamMembers) {
    rows.push([
      'team-member',
      member.name,
      `${member.averageScore}%`,
      `${member.sessions} sessions | ${member.completedSessions} completed | ${member.role} | ${member.email}`,
    ])
  }

  for (const cohort of overview.cohorts) {
    rows.push([
      'cohort',
      cohort.name,
      `${cohort.memberCount} members`,
      `${cohort.averageScore}% avg | ${cohort.packCount} packs | ${cohort.focusArea}`,
    ])
  }

  for (const pack of overview.scenarioPacks) {
    rows.push([
      'scenario-pack',
      pack.name,
      pack.launchStatus,
      `${pack.scenarioTitles.join(' | ')}${pack.cohortName ? ` | cohort: ${pack.cohortName}` : ''}`,
    ])
  }

  for (const recommendation of overview.recommendedPracticeQueue.slice(0, 5)) {
    rows.push([
      'recommendation',
      recommendation.scenarioName,
      `${recommendation.currentAverageScore}% avg`,
      `${recommendation.reason}${recommendation.recommendedModeLabel ? ` | mode: ${recommendation.recommendedModeLabel}` : ''}`,
    ])
  }

  for (const comparison of overview.scenarioComparisons.slice(0, 5)) {
    rows.push([
      'comparison',
      comparison.scenarioName,
      `${comparison.latestScore}% vs ${comparison.previousScore}%`,
      `${comparison.deltaScore >= 0 ? '+' : ''}${comparison.deltaScore} delta | ${comparison.takeaway}`,
    ])
  }

  for (const session of overview.recentSessions) {
    rows.push([
      'recent-session',
      session.managerName,
      `${session.score}%`,
      `${session.scenarioName} | ${session.modeLabel} | ${session.branchLabel} | tone: ${session.toneLabel}`,
    ])
  }

  return rows.map((row) => row.map(escapeCsvValue).join(',')).join('\n')
}

export async function exportOrganizationReport(
  userId: string,
  format: 'json' | 'csv' = 'json'
): Promise<OrganizationExportResult> {
  const overview = await getOrganizationOverview(userId)
  const generatedAt = new Date()
  const slug = overview.organization?.slug || 'talktrack-workspace'
  const stamp = generatedAt.toISOString().replace(/[:.]/g, '-')

  if (format === 'csv') {
    return {
      filename: `${slug}-report-${stamp}.csv`,
      contentType: 'text/csv; charset=utf-8',
      body: buildOrganizationExportCsv(overview, generatedAt),
    }
  }

  return {
    filename: `${slug}-report-${stamp}.json`,
    contentType: 'application/json; charset=utf-8',
    body: JSON.stringify(
      {
        generatedAt: generatedAt.toISOString(),
        overview,
      },
      null,
      2
    ),
  }
}

export async function getOrganizationOverview(userId: string): Promise<OrganizationOverviewResponse> {
  try {
    const bundle = await loadOrganizationBundle(userId)

    if (!bundle.organization) {
      return {
        organization: null,
        setupRequired: true,
        metrics: {
          memberCount: 0,
          activeManagers: 0,
          averageScore: 0,
          completionRate: 0,
          totalSessions: 0,
          cohortCount: 0,
          scenarioPackCount: 0,
          coveragePercent: 0,
          lastPracticeAt: null,
        },
        teamMembers: [],
        cohorts: [],
        scenarioPacks: [],
        recentSessions: [],
        skillBreakdown: [],
        recommendedPracticeQueue: [],
        scenarioComparisons: [],
        improvementThemes: [],
        weakestSkill: null,
        recommendedActions: ['Create a workspace to start building team training programs.'],
        availableScenarios: [],
      }
    }

    const insights = buildProgressInsights(bundle.sessions as any, bundle.progressRows as any, bundle.scenarios)
    const teamMembers = buildTeamMembers(bundle.teamMembers, bundle.sessions)
    const cohorts = buildCohorts(bundle.cohorts, bundle.sessions, teamMembers)
    const scenarioPacks = buildScenarioPacks(bundle.scenarioPacks, bundle.scenarios)
    const recentSessions = buildRecentSessions(bundle.sessions)
    const metrics = buildOrgMetrics(bundle.teamMembers, bundle.sessions, bundle.scenarioPacks, bundle.scenarios)

    const recommendedActions = buildRecommendedActions(
      true,
      cohorts,
      scenarioPacks,
      insights.weakestSkill,
      insights.recommendedPracticeQueue
    )

    return {
      organization: bundle.organization,
      setupRequired: false,
      metrics: {
        ...metrics,
        cohortCount: cohorts.length,
      },
      teamMembers,
      cohorts: buildCohorts(bundle.cohorts, bundle.sessions, teamMembers),
      scenarioPacks,
      recentSessions,
      skillBreakdown: insights.skillBreakdown,
      recommendedPracticeQueue: insights.recommendedPracticeQueue,
      scenarioComparisons: insights.scenarioComparisons,
      improvementThemes: insights.improvementThemes,
      weakestSkill: insights.weakestSkill,
      recommendedActions,
      availableScenarios: bundle.scenarios,
    }
  } catch (error) {
    logger.error('Get organization overview error:', error)
    throw error
  }
}

export async function createOrganizationWorkspace(userId: string, input: OrganizationSetupInput) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        organizationId: true,
      },
    })

    if (!user) {
      throw new Error('User not found')
    }

    if (user.organizationId) {
      throw new Error('User already belongs to a workspace')
    }

    const slug = slugify(input.slug || input.name)
    const organization = await prisma.organization.create({
      data: {
        name: input.name,
        slug,
        industry: input.industry,
        plan: input.plan || 'TEAM',
      },
    })

    await prisma.user.update({
      where: { id: userId },
      data: { organizationId: organization.id },
    })

    return getOrganizationOverview(userId)
  } catch (error) {
    logger.error('Create organization workspace error:', error)
    throw error
  }
}

export async function createCohort(userId: string, input: CohortInput) {
  try {
    const bundle = await loadOrganizationBundle(userId)
    if (!bundle.organization) {
      throw new Error('Create a workspace first')
    }

    const orgUserIds = bundle.teamMembers.map((member) => member.id)
    const requestedMembers = dedupe([userId, ...(input.memberUserIds || [])])
    const invalidMembers = requestedMembers.filter((memberId) => !orgUserIds.includes(memberId))

    if (invalidMembers.length > 0) {
      throw new Error('One or more selected members do not belong to this workspace')
    }

    await prisma.cohort.create({
      data: {
        organizationId: bundle.organization.id,
        name: input.name,
        focusArea: input.focusArea,
        description: input.description || null,
        memberUserIds: requestedMembers,
        memberCount: requestedMembers.length,
      },
    })

    return getOrganizationOverview(userId)
  } catch (error) {
    logger.error('Create cohort error:', error)
    throw error
  }
}

export async function updateCohortMembers(userId: string, cohortId: string, input: CohortMemberInput) {
  try {
    const bundle = await loadOrganizationBundle(userId)
    if (!bundle.organization) {
      throw new Error('Create a workspace first')
    }

    const cohort = await prisma.cohort.findUnique({
      where: { id: cohortId },
      select: {
        id: true,
        organizationId: true,
        memberUserIds: true,
      },
    })

    if (!cohort || cohort.organizationId !== bundle.organization.id) {
      throw new Error('Cohort not found')
    }

    const orgUserIds = bundle.teamMembers.map((member) => member.id)
    const requestedMembers = dedupe([...(input.memberUserIds || [])])
    const invalidMembers = requestedMembers.filter((memberId) => !orgUserIds.includes(memberId))

    if (invalidMembers.length > 0) {
      throw new Error('One or more selected members do not belong to this workspace')
    }

    const memberUserIds = dedupe([...cohort.memberUserIds, ...requestedMembers])

    await prisma.cohort.update({
      where: { id: cohort.id },
      data: {
        memberUserIds,
        memberCount: memberUserIds.length,
      },
    })

    return getOrganizationOverview(userId)
  } catch (error) {
    logger.error('Update cohort members error:', error)
    throw error
  }
}

export async function createScenarioPack(userId: string, input: ScenarioPackInput) {
  try {
    const bundle = await loadOrganizationBundle(userId)
    if (!bundle.organization) {
      throw new Error('Create a workspace first')
    }

    if (input.scenarioIds.length === 0) {
      throw new Error('Select at least one scenario')
    }

    const scenarios = await prisma.scenario.findMany({
      where: { id: { in: input.scenarioIds } },
      select: { id: true },
    })

    if (scenarios.length !== input.scenarioIds.length) {
      throw new Error('One or more scenarios could not be found')
    }

    let cohortId: string | null = input.cohortId || null
    let assignedManagers = 0

    if (cohortId) {
      const cohort = await prisma.cohort.findUnique({
        where: { id: cohortId },
        select: { id: true, organizationId: true, memberCount: true },
      })

      if (!cohort || cohort.organizationId !== bundle.organization.id) {
        throw new Error('Cohort not found')
      }

      assignedManagers = cohort.memberCount
    }

    await prisma.scenarioPack.create({
      data: {
        organizationId: bundle.organization.id,
        cohortId,
        name: input.name,
        description: input.description,
        targetAudience: input.targetAudience,
        scenarioIds: input.scenarioIds,
        assignedManagers,
        launchStatus: input.launchStatus || 'DRAFT',
      },
    })

    return getOrganizationOverview(userId)
  } catch (error) {
    logger.error('Create scenario pack error:', error)
    throw error
  }
}

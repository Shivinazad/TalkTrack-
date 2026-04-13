'use client'

import Link from 'next/link'
import { useAuthStore } from '@/lib/auth'
import { ArrowRight, BarChart3, Brain, CheckCircle2, Feather, Sparkles, Users, Zap } from 'lucide-react'

export default function HomePage() {
  const { user } = useAuthStore()

  const features = [
    {
      icon: Brain,
      title: 'AI Role-Player',
      description: 'Practice against realistic emotional responses: defensiveness, tears, silence.',
    },
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'Measure improvement over time with detailed analytics and benchmarks.',
    },
    {
      icon: Zap,
      title: 'Scenario Library',
      description: '5 core scenarios: performance reviews, terminations, feedback, mediation.',
    },
    {
      icon: Users,
      title: 'Team Training',
      description: 'Onboard manager cohorts with structured practice and progress management.',
    },
  ]

  const scenarios = [
    {
      title: 'Performance Review',
      description: 'Deliver critical feedback during annual performance reviews.',
      tone: 'amber',
    },
    {
      title: 'Termination',
      description: 'Have the termination conversation with confidence and clarity.',
      tone: 'rose',
    },
    {
      title: 'Conflict Mediation',
      description: 'Resolve team conflicts and restore working relationships.',
      tone: 'moss',
    },
    {
      title: 'Difficult Feedback',
      description: 'Give hard feedback in real-time on problematic behavior.',
      tone: 'clay',
    },
    {
      title: 'Career Conversation',
      description: 'Discuss growth, development, or potential career pivots.',
      tone: 'olive',
    },
  ]

  return (
    <div className="editorial-shell w-full">
      <section className="relative overflow-hidden px-4 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-end gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-8">
              <div className="editorial-chip w-fit">
                <Sparkles size={14} />
                Manager rehearsal studio
              </div>

              <div className="space-y-5">
                <h1 className="display-accent max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.05em] text-[var(--ink)] md:text-7xl">
                  Practice the conversation before the room asks for courage.
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-[var(--ink-soft)] md:text-xl">
                  Talktrack gives managers a quiet, highly realistic space to rehearse difficult moments with an AI role-player already holding the other side of the conversation.
                  <span className="italic-accent text-[var(--ink)]">No scripts. No blue chrome. Just rehearsal.</span>
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                {user ? (
                  <Link href="/scenarios" className="editorial-button">
                    Continue practice <ArrowRight size={18} />
                  </Link>
                ) : (
                  <>
                    <Link href="/register" className="editorial-button">
                      Start free <ArrowRight size={18} />
                    </Link>
                    <Link href="/login" className="editorial-button editorial-button-secondary">
                      Sign in
                    </Link>
                  </>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  'Scenario already loaded',
                  'Role-player stays in character',
                  'Feedback arrives immediately',
                ].map((item) => (
                  <div key={item} className="surface-card px-4 py-3 text-sm text-[var(--ink-soft)]">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card-strong p-8 lg:p-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">Design philosophy</p>
                  <h2 className="mt-2 display-accent text-3xl font-semibold text-[var(--ink)]">Quiet, tactile, editorial.</h2>
                </div>
                <Feather className="text-[var(--accent)]" size={22} />
              </div>

              <div className="mt-8 space-y-4">
                {[
                  'Warm paper backgrounds instead of hard digital blues.',
                  'Large serif headings with italic emphasis where the eye should linger.',
                  'Clear hierarchy, generous spacing, and fewer visual distractions.',
                ].map((line) => (
                  <div key={line} className="rounded-2xl border border-[var(--border)] bg-[rgba(255,252,247,0.85)] px-4 py-4 text-[var(--ink-soft)]">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">Core experience</p>
              <h2 className="mt-2 display-accent text-4xl font-semibold text-[var(--ink)]">How Talktrack feels</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[var(--ink-soft)]">
              The product should feel more like a private coaching room than a dashboard. Every surface should reduce noise and keep attention on the conversation.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <div key={idx} className="surface-card p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-strong)]">
                    <Icon className="text-[var(--accent-strong)]" size={22} />
                  </div>
                  <h3 className="mt-6 text-xl font-semibold text-[var(--ink)]">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">Scenario library</p>
            <h2 className="mt-2 display-accent text-4xl font-semibold text-[var(--ink)]">Five core conversations</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {scenarios.map((scenario, idx) => (
              <div key={idx} className="surface-card-strong p-7">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-semibold text-[var(--ink)]">{scenario.title}</h3>
                  <CheckCircle2 className="text-[var(--accent)]" size={22} />
                </div>
                <p className="mt-4 text-sm leading-7 text-[var(--ink-soft)]">{scenario.description}</p>
                <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[rgba(255,252,247,0.8)] p-4">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--ink-soft)]">What changes with each run</p>
                  <p className="mt-2 text-sm leading-7 text-[var(--ink)]">
                    Repetition, tone, and scenario memory reshape the exchange so the same conversation never feels identical twice.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {[
            { value: '12x', label: 'Recommended rehearsal loops' },
            { value: '1 room', label: 'One focused conversation at a time' },
            { value: '0 blue', label: 'A calmer visual language' },
          ].map((stat) => (
            <div key={stat.label} className="surface-card p-7 text-center">
              <div className="display-accent text-5xl font-semibold text-[var(--ink)]">{stat.value}</div>
              <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 pb-20 pt-8">
        <div className="mx-auto max-w-5xl">
          <div className="surface-card-strong px-8 py-10 text-center md:px-12 md:py-14">
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--ink-soft)]">Start the rehearsal</p>
            <h2 className="mt-3 display-accent text-4xl font-semibold text-[var(--ink)] md:text-5xl">
              A better conversation is usually a better rehearsal.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[var(--ink-soft)] md:text-base">
              Open the practice room, pick a scenario, and let the role-player answer like a real employee would.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {user ? (
                <Link href="/scenarios" className="editorial-button">
                  Go to scenarios <ArrowRight size={18} />
                </Link>
              ) : (
                <Link href="/register" className="editorial-button">
                  Create an account <ArrowRight size={18} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

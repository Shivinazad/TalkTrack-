'use client'

import Link from 'next/link'
import { useAuthStore } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { LogOut, Feather, Sparkles } from 'lucide-react'

export default function Navigation() {
  const { user, logout } = useAuthStore()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(244,238,228,0.9)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-dark)] text-[#f7efe2] shadow-[0_12px_30px_rgba(32,24,18,0.16)] transition-transform group-hover:-translate-y-0.5">
              <Feather size={18} />
            </div>
            <div className="leading-tight">
              <span className="display-accent text-2xl font-semibold tracking-[-0.03em] text-[var(--ink)]">Talktrack</span>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--ink-soft)]">Practice room</p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/dashboard" className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-soft)] transition hover:bg-[var(--surface-strong)] hover:text-[var(--ink)]">
                  Dashboard
                </Link>
                <Link href="/enterprise" className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-soft)] transition hover:bg-[var(--surface-strong)] hover:text-[var(--ink)]">
                  {user.organizationId ? 'Enterprise' : 'Workspace'}
                </Link>
                <Link href="/scenarios" className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-soft)] transition hover:bg-[var(--surface-strong)] hover:text-[var(--ink)]">
                  Practice
                </Link>
                <div className="ml-2 flex items-center gap-4 border-l border-[var(--border)] pl-5">
                  <div className="text-right">
                    <span className="block text-sm font-semibold text-[var(--ink)]">{user.name}</span>
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[var(--ink-soft)]">Manager</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-strong)]"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-soft)] transition hover:bg-[var(--surface-strong)] hover:text-[var(--ink)]">
                  Login
                </Link>
                <Link href="/register" className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-dark)] px-5 py-2.5 text-sm font-semibold text-[#f8f1e6] transition hover:-translate-y-0.5 hover:bg-[#352821]">
                  <Sparkles size={16} />
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

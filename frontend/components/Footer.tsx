'use client'

import Link from 'next/link'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-dark)] text-[#f0e6d9]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 mb-10">
          <div>
            <h3 className="display-accent text-2xl font-semibold text-white">Talktrack</h3>
            <p className="mt-4 text-sm leading-7 text-[#d7c7b6]">
              A quiet room for managers to rehearse difficult conversations before they happen in the real world.
            </p>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.3em] text-[#bfae9c]">Product</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/scenarios" className="text-[#f0e6d9] transition hover:text-white">Scenarios</Link></li>
              <li><Link href="/dashboard" className="text-[#f0e6d9] transition hover:text-white">Dashboard</Link></li>
              <li><Link href="/enterprise" className="text-[#f0e6d9] transition hover:text-white">Workspace</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.3em] text-[#bfae9c]">Company</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/about" className="text-[#f0e6d9] transition hover:text-white">About</Link></li>
              <li><Link href="/contact" className="text-[#f0e6d9] transition hover:text-white">Contact</Link></li>
              <li><Link href="/register" className="text-[#f0e6d9] transition hover:text-white">Start free</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-[0.3em] text-[#bfae9c]">Legal</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/privacy" className="text-[#f0e6d9] transition hover:text-white">Privacy</Link></li>
              <li><Link href="/terms" className="text-[#f0e6d9] transition hover:text-white">Terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/10 pt-8 text-sm md:flex-row md:items-center md:justify-between">
          <p className="text-[#cbb9a5]">&copy; {currentYear} Talktrack. All rights reserved.</p>
          <div className="flex gap-4 text-[#d7c7b6]">
            <a href="#" className="transition hover:text-white">Twitter</a>
            <a href="#" className="transition hover:text-white">LinkedIn</a>
            <a href="#" className="transition hover:text-white">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

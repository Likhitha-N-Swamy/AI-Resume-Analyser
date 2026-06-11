import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

export function PublicShell({ children }: { children: ReactNode }) {
  const { token } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-slate-900 text-white shadow-sm">
              <span className="text-sm font-semibold">AI</span>
            </div>
            <span className="text-sm font-semibold text-slate-900">AI Resume Analyzer</span>
          </Link>
          <div className="flex items-center gap-2">
            {token ? (
              <Link
                to="/upload"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Log in
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-10">{children}</div>
    </div>
  )
}

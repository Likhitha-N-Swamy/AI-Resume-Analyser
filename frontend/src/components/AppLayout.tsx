import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-md px-3 py-2 text-sm font-medium transition',
          isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900',
        ].join(' ')
      }
      end={to === '/'}
    >
      {label}
    </NavLink>
  )
}

export function AppLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-indigo-600 to-slate-900 text-white shadow-sm">
              <span className="text-sm font-semibold">AI</span>
            </div>
            <div>
              <div className="text-sm font-semibold leading-4 text-slate-900">AI Resume Analyzer</div>
              <div className="text-xs text-slate-500">Resume ↔ Job match</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex items-center gap-1">
              <NavItem to="/" label="Home" />
              <NavItem to="/upload" label="Upload" />
              <NavItem to="/job" label="Job" />
              <NavItem to="/results" label="Results" />
            </nav>
            <div className="ml-2 hidden h-6 w-px bg-slate-200 sm:block" />
            <span className="max-w-[160px] truncate text-xs text-slate-600 sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={() => {
                logout()
                window.location.href = '/login'
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 text-xs text-slate-500">
          FastAPI · React · MongoDB · spaCy · OpenAI
        </div>
      </footer>
    </div>
  )
}

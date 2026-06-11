import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { login, signup } from '../lib/api'
import { PublicShell } from '../components/PublicShell'
import { Card } from '../components/Card'

export function LoginPage() {
  const nav = useNavigate()
  const { setSession } = useAuth()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (mode === 'signup') {
        await signup({ name, email, password })
        setMode('login')
        setPassword('')
      } else {
        const res = await login({ email, password })
        setSession(res.access_token, res.user)
        nav('/upload', { replace: true })
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-md">
        <Card
          title={mode === 'login' ? 'Welcome back' : 'Create an account'}
          subtitle="Secure JWT authentication. Your analyses stay tied to your account."
        >
          <form onSubmit={onSubmit} className="space-y-4">
            {mode === 'signup' ? (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                  placeholder="Jane Doe"
                />
              </div>
            ) : null}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                placeholder="you@company.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Password</label>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                placeholder="••••••••"
              />
            </div>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-400"
            >
              {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-slate-600">
            {mode === 'login' ? (
              <>
                No account?{' '}
                <button type="button" className="font-semibold text-indigo-600" onClick={() => setMode('signup')}>
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button type="button" className="font-semibold text-indigo-600" onClick={() => setMode('login')}>
                  Log in
                </button>
              </>
            )}
          </p>
          <p className="mt-4 text-center text-xs text-slate-500">
            <Link to="/" className="hover:text-slate-800">
              ← Back to home
            </Link>
          </p>
        </Card>
      </div>
    </PublicShell>
  )
}

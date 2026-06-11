import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { PublicShell } from '../components/PublicShell'
import { useAuth } from '../context/AuthContext'

export function HomePage() {
  const { token } = useAuth()
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
  const healthUrl = `${apiBase.replace(/\/api\/?$/, '')}/api/health`

  return (
    <PublicShell>
      <div className="space-y-8">
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-indigo-50/40 to-slate-50 p-8 shadow-sm">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">AI-powered hiring prep</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">AI Resume Analyzer</h1>
            <p className="mt-3 text-slate-600">
              Upload a resume, paste a job description, and get an ATS-style match score, skill gaps, and practical
              improvement suggestions—secured with JWT auth.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={token ? '/upload' : '/login'}
                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {token ? 'Go to dashboard' : 'Get started'}
              </Link>
              <a
                href={healthUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                API health
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card title="1) Upload PDF" subtitle="We extract resume text from your PDF.">
            <p className="text-sm text-slate-600">Text-based PDFs work best (not scanned images).</p>
          </Card>
          <Card title="2) Paste job description" subtitle="We extract the required skills.">
            <p className="text-sm text-slate-600">The more detailed the posting, the better the match quality.</p>
          </Card>
          <Card title="3) View results" subtitle="Score, gaps, and improvements.">
            <p className="text-sm text-slate-600">See matched / missing skills and actionable resume edits.</p>
          </Card>
        </div>
      </div>
    </PublicShell>
  )
}

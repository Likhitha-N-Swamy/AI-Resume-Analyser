import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { Chip } from '../components/Chip'
import { CircularScore } from '../components/CircularScore'
import {
  buildReportText,
  resumeStrengthFromScore,
  smartInsights,
  strengthDescription,
  strengthLabel,
} from '../lib/insights'
import { loadAnalysis } from '../lib/storage'
import type { AnalysisData } from '../lib/types'

function LinearBar({ value }: { value: number }) {
  const v = Math.min(100, Math.max(0, value))
  const color = v >= 75 ? 'bg-green-500' : v >= 50 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${v}%` }} />
    </div>
  )
}

function StrengthBadge({ score }: { score: number }) {
  const s = resumeStrengthFromScore(score)
  const styles =
    s === 'excellent'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : s === 'good'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-red-200 bg-red-50 text-red-900'
  return (
    <div className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold ${styles}`}>
      <span className="text-xs uppercase tracking-wide opacity-80">Resume strength</span>
      <span>{strengthLabel(s)}</span>
    </div>
  )
}

export function AnalysisResultPage() {
  const data = loadAnalysis() as AnalysisData | null

  if (!data) {
    return (
      <Card title="No analysis yet" subtitle="Upload a resume and paste a job description to generate results.">
        <Link
          to="/upload"
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Start analysis
        </Link>
      </Card>
    )
  }

  const { ats, suggestions, job } = data
  const score = ats.score
  const strength = resumeStrengthFromScore(score)
  const insights = smartInsights(score, ats.missing_skills.length, ats.matched_skills.length)
  const criticalMissing = ats.missing_skills.slice(0, 8)

  function downloadTxt() {
    const text = buildReportText({
      atsScore: score,
      strength,
      matched: ats.matched_skills,
      missing: ats.missing_skills,
      extra: ats.extra_skills,
      suggestions,
      jobDescription: job.job_description,
    })
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'resume-analysis-report.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h1 className="text-2xl font-semibold text-slate-900">Results dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">{strengthDescription(strength)}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <StrengthBadge score={score} />
              <span className="text-xs text-slate-500">
                {ats.counts?.matched_total ?? ats.matched_skills.length} /{' '}
                {ats.counts?.required_total ?? job.required_skills.length} required skills matched
              </span>
            </div>
          </div>
          <CircularScore score={score} />
        </div>
        <div className="mt-6">
          <div className="mb-2 flex justify-between text-xs font-medium text-slate-600">
            <span>Match progress</span>
            <span>{score.toFixed(1)}%</span>
          </div>
          <LinearBar value={score} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Smart insights" subtitle="Based on your ATS score and skill gaps.">
          <ul className="space-y-2 text-sm text-slate-700">
            {insights.map((line, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Critical gaps" subtitle="Prioritize these missing skills first.">
          <div className="flex flex-wrap gap-2">
            {criticalMissing.length ? (
              criticalMissing.map((s) => <Chip key={s} label={s} tone="red" />)
            ) : (
              <span className="text-sm text-slate-600">No critical gaps — nice work.</span>
            )}
          </div>
        </Card>
        <Card title="Export" subtitle="Download a text report for your records.">
          <button
            type="button"
            onClick={downloadTxt}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            Download report (.txt)
          </button>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Skill match" subtitle="Matched and missing skills from the job post.">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">Matched</div>
                <div className="text-xs text-slate-500">{ats.matched_skills.length}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ats.matched_skills.length ? (
                  ats.matched_skills.map((s) => <Chip key={s} label={s} tone="green" />)
                ) : (
                  <span className="text-sm text-slate-600">No matched skills detected.</span>
                )}
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">Missing</div>
                <div className="text-xs text-slate-500">{ats.missing_skills.length}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ats.missing_skills.length ? (
                  ats.missing_skills.map((s) => <Chip key={s} label={s} tone="red" />)
                ) : (
                  <span className="text-sm text-slate-600">No missing skills detected.</span>
                )}
              </div>
            </div>
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-sm font-semibold text-slate-900">Extra skills</div>
            <p className="mt-1 text-sm text-slate-600">
              Present in your resume but not flagged as required in the job text.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ats.extra_skills.length ? (
                ats.extra_skills.map((s) => <Chip key={s} label={s} tone="slate" />)
              ) : (
                <span className="text-sm text-slate-600">None</span>
              )}
            </div>
          </div>
        </Card>

        <Card title="AI suggestions" subtitle="Actionable improvements to align with the role.">
          <ol className="space-y-3 text-sm text-slate-800">
            {suggestions.length ? (
              suggestions.map((s, idx) => (
                <li key={idx} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                    {idx + 1}
                  </div>
                  <div className="leading-6">{s}</div>
                </li>
              ))
            ) : (
              <li className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-700">
                Suggestions will appear here after analysis.
              </li>
            )}
          </ol>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/upload"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Upload a new resume
            </Link>
            <Link
              to="/job"
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Analyze another job
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}

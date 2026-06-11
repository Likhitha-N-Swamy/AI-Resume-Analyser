import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/Card'
import { useAuth } from '../context/AuthContext'
import { submitJobDescription } from '../lib/api'
import { loadResume, saveAnalysis } from '../lib/storage'
import { fallbackSuggestions } from '../lib/suggestions'
import type { AnalysisData } from '../lib/types'

export function JobDescriptionPage() {
  const { token } = useAuth()
  const nav = useNavigate()
  const resume = loadResume()
  const [jobDescription, setJobDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = useMemo(
    () => !!token && !!resume?.resume_id && jobDescription.trim().length > 10 && !busy,
    [token, resume, jobDescription, busy],
  )

  async function onAnalyze() {
    if (!token) {
      setError('Please log in.')
      return
    }
    if (!resume?.resume_id) {
      setError('Please upload a resume first.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await submitJobDescription({ resume_id: resume.resume_id, job_description: jobDescription }, token)

      const ats = res.ats
      const suggestions = (
        res.suggestions?.length ? res.suggestions : fallbackSuggestions(ats.missing_skills)
      ).slice(0, 10)

      const analysis: AnalysisData = {
        resume: {
          resume_id: res.resume_id,
          filename: resume.filename,
          resume_text: res.resume_text,
          skills: res.extracted_skills || resume.skills || [],
        },
        job: {
          job_description: res.job_description,
          required_skills: res.required_skills || [],
        },
        ats,
        suggestions,
      }

      saveAnalysis(analysis)
      nav('/results')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Analysis failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Paste the job description</h1>
        <p className="mt-1 text-sm text-slate-600">We’ll extract required skills and compare them with your resume.</p>
      </div>

      {!resume ? (
        <Card title="Resume required" subtitle="Upload a resume before analyzing.">
          <div className="text-sm text-slate-700">
            Go to the Upload page, upload your PDF, then come back here.
          </div>
        </Card>
      ) : (
        <Card title="Job description" subtitle="Paste the full posting, including requirements and responsibilities.">
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={12}
            className="w-full resize-y rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm outline-none focus:border-slate-400"
            placeholder="Paste job description here…"
          />
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          <div className="mt-4 flex items-center justify-end">
            <button
              type="button"
              disabled={!canSubmit}
              onClick={onAnalyze}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {busy ? 'Analyzing…' : 'Analyze'}
            </button>
          </div>
        </Card>
      )}
    </div>
  )
}

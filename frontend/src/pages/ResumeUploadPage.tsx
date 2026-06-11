import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/Card'
import { Chip } from '../components/Chip'
import { useAuth } from '../context/AuthContext'
import { uploadResumePdf } from '../lib/api'
import { saveResume } from '../lib/storage'
import type { ResumeUploadResponse } from '../lib/types'

export function ResumeUploadPage() {
  const { token } = useAuth()
  const nav = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploaded, setUploaded] = useState<ResumeUploadResponse | null>(null)

  const canSubmit = useMemo(() => !!file && !!token && !busy, [file, token, busy])

  async function onUpload() {
    if (!file || !token) return
    setBusy(true)
    setError(null)
    try {
      const res = await uploadResumePdf(file, token)
      setUploaded(res)
      saveResume(res)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Upload your resume</h1>
        <p className="mt-1 text-sm text-slate-600">Upload a PDF resume to extract text and skills.</p>
      </div>

      <Card title="Resume PDF" subtitle="Only PDF files are supported.">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
          />
          <button
            type="button"
            disabled={!canSubmit}
            onClick={onUpload}
            className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {busy ? 'Uploading…' : 'Upload'}
          </button>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
      </Card>

      {uploaded ? (
        <Card
          title="Extracted skills"
          subtitle="These skills were detected in your resume."
          right={
            <button
              type="button"
              onClick={() => nav('/job')}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Continue
            </button>
          }
        >
          <div className="flex flex-wrap gap-2">
            {(uploaded.skills || []).length ? (
              uploaded.skills.map((s) => <Chip key={s} label={s} tone="blue" />)
            ) : (
              <span className="text-sm text-slate-600">No skills detected yet. Continue anyway.</span>
            )}
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer text-sm font-medium text-slate-700">Preview extracted text</summary>
            <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              {uploaded.resume_text}
            </pre>
          </details>
        </Card>
      ) : null}
    </div>
  )
}

import type { AnalysisData, ResumeUploadResponse } from './types'

const RESUME_KEY = 'ara_resume_v1'
const ANALYSIS_KEY = 'ara_analysis_v1'

export function saveResume(data: ResumeUploadResponse) {
  localStorage.setItem(RESUME_KEY, JSON.stringify(data))
}

export function loadResume(): ResumeUploadResponse | null {
  try {
    const raw = localStorage.getItem(RESUME_KEY)
    return raw ? (JSON.parse(raw) as ResumeUploadResponse) : null
  } catch {
    return null
  }
}

export function clearResume() {
  localStorage.removeItem(RESUME_KEY)
}

export function saveAnalysis(data: AnalysisData) {
  localStorage.setItem(ANALYSIS_KEY, JSON.stringify(data))
}

export function loadAnalysis(): AnalysisData | null {
  try {
    const raw = localStorage.getItem(ANALYSIS_KEY)
    return raw ? (JSON.parse(raw) as AnalysisData) : null
  } catch {
    return null
  }
}

export function clearAnalysis() {
  localStorage.removeItem(ANALYSIS_KEY)
}


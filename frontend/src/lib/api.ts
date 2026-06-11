import type { JobSubmitResponse, ResumeUploadResponse } from './types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

/** e.g. http://localhost:8000 */
function serverOrigin(): string {
  return API_BASE_URL.replace(/\/api\/?$/, '')
}

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const data = await res.json()
    if (typeof data?.detail === 'string') return data.detail
    if (Array.isArray(data?.detail)) {
      return data.detail.map((d: { msg?: string }) => d.msg || JSON.stringify(d)).join('; ')
    }
    return JSON.stringify(data)
  } catch {
    return await res.text()
  }
}

function authHeaders(token: string | null): HeadersInit {
  const h: Record<string, string> = {}
  if (token) h.Authorization = `Bearer ${token}`
  return h
}

export async function signup(payload: { name: string; email: string; password: string }) {
  const res = await fetch(`${serverOrigin()}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail || 'Signup failed')
  return data as { message: string; user_id: string; email: string }
}

export async function login(payload: { email: string; password: string }) {
  const res = await fetch(`${serverOrigin()}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail || 'Login failed')
  return data as {
    access_token: string
    token_type: string
    user: { id: string; name: string; email: string }
  }
}

export async function uploadResumePdf(file: File, token: string): Promise<ResumeUploadResponse> {
  const fd = new FormData()
  fd.append('resume_pdf', file)

  const res = await fetch(`${API_BASE_URL}/resumes/upload`, {
    method: 'POST',
    headers: authHeaders(token),
    body: fd,
  })

  if (!res.ok) {
    throw new Error(await readErrorMessage(res))
  }
  return (await res.json()) as ResumeUploadResponse
}

export async function submitJobDescription(
  payload: { resume_id: string; job_description: string },
  token: string,
): Promise<JobSubmitResponse> {
  const res = await fetch(`${API_BASE_URL}/jobs/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    throw new Error(await readErrorMessage(res))
  }
  return (await res.json()) as JobSubmitResponse
}

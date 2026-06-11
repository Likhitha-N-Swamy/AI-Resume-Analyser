import type { AtsMatch } from './types'

function norm(s: string): string {
  return (s || '').trim().toLowerCase()
}

function dedupeKeepOrder(arr: string[]): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const x of arr) {
    const n = norm(x)
    if (!n) continue
    if (seen.has(n)) continue
    seen.add(n)
    out.push(n)
  }
  return out
}

export function calculateAtsMatch(resumeSkills: string[], requiredSkills: string[]): AtsMatch {
  const req = dedupeKeepOrder(requiredSkills)
  const res = dedupeKeepOrder(resumeSkills)

  const resSet = new Set(res)
  const reqSet = new Set(req)

  const matched_skills: string[] = []
  const missing_skills: string[] = []
  for (const s of req) {
    if (resSet.has(s)) matched_skills.push(s)
    else missing_skills.push(s)
  }

  const extra_skills: string[] = []
  for (const s of res) {
    if (!reqSet.has(s)) extra_skills.push(s)
  }

  const score = req.length === 0 ? 0 : Math.round(((matched_skills.length / req.length) * 100) * 10) / 10
  return { score, matched_skills, missing_skills, extra_skills }
}


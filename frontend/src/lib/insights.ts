export type ResumeStrength = 'weak' | 'good' | 'excellent'

export function resumeStrengthFromScore(score: number): ResumeStrength {
  if (score < 50) return 'weak'
  if (score < 75) return 'good'
  return 'excellent'
}

export function strengthLabel(s: ResumeStrength): string {
  if (s === 'weak') return 'Needs work'
  if (s === 'good') return 'Good fit'
  return 'Strong match'
}

export function strengthDescription(s: ResumeStrength): string {
  if (s === 'weak') return 'Focus on closing skill gaps and aligning keywords with the posting.'
  if (s === 'good') return 'You cover many requirements; tighten bullets and quantify impact.'
  return 'Strong overlap—polish phrasing and ensure metrics stand out.'
}

export function smartInsights(score: number, missingCount: number, matchedCount: number): string[] {
  const out: string[] = []
  if (score >= 80) {
    out.push('High keyword overlap—ensure your summary still reads naturally to humans.')
  } else if (score >= 60) {
    out.push('Solid baseline—prioritize the missing skills that appear in “must-have” sections.')
  } else {
    out.push('Low overlap—consider tailoring your headline and top 2 roles to this stack.')
  }
  if (missingCount > 8) {
    out.push('Many gaps detected: pick the top 5 missing skills and add proof (projects or work).')
  } else if (missingCount > 0) {
    out.push('A few targeted bullets can move the needle without rewriting the whole resume.')
  }
  if (matchedCount === 0 && score === 0) {
    out.push('No overlapping skills found—check that the job text and resume are for the same domain.')
  }
  return out.slice(0, 4)
}

export function buildReportText(payload: {
  atsScore: number
  strength: ResumeStrength
  matched: string[]
  missing: string[]
  extra: string[]
  suggestions: string[]
  jobDescription: string
}): string {
  const lines = [
    'AI Resume Analyzer — Report',
    '========================',
    '',
    `ATS score: ${payload.atsScore.toFixed(1)}%`,
    `Resume strength: ${payload.strength}`,
    '',
    'Matched skills:',
    ...payload.matched.map((s) => `  • ${s}`),
    '',
    'Missing skills:',
    ...payload.missing.map((s) => `  • ${s}`),
    '',
    'Extra skills (resume, not required):',
    ...payload.extra.map((s) => `  • ${s}`),
    '',
    'Suggestions:',
    ...payload.suggestions.map((s, i) => `${i + 1}. ${s}`),
    '',
    '--- Job description (excerpt) ---',
    payload.jobDescription.slice(0, 4000),
    '',
  ]
  return lines.join('\n')
}

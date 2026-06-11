export function fallbackSuggestions(missingSkills: string[]): string[] {
  const ms = (missingSkills || []).filter(Boolean).slice(0, 12)
  const out: string[] = []
  if (ms.length) {
    out.push(`Add 2–4 bullet points demonstrating experience with: ${ms.join(', ')}.`)
  }
  out.push('Mirror key job-description keywords in your summary and recent experience (without keyword stuffing).')
  out.push('Quantify impact for recent projects (metrics, scale, latency, cost, revenue).')
  out.push('Group skills by category (Languages, Frameworks, Databases, Cloud, Tools) and ensure consistency with the job post.')
  out.push('Move the most relevant projects/roles to the top and tighten unrelated bullets.')
  return out.slice(0, 8)
}


function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function tone(score: number) {
  if (score >= 80) return { ring: 'stroke-green-500', text: 'text-green-700', badge: 'bg-green-50 border-green-200' }
  if (score >= 60) return { ring: 'stroke-amber-500', text: 'text-amber-700', badge: 'bg-amber-50 border-amber-200' }
  return { ring: 'stroke-red-500', text: 'text-red-700', badge: 'bg-red-50 border-red-200' }
}

export function CircularScore({
  score,
  size = 112,
  stroke = 10,
  label = 'ATS match',
}: {
  score: number
  size?: number
  stroke?: number
  label?: string
}) {
  const s = clamp(score, 0, 100)
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const dashOffset = c * (1 - s / 100)
  const t = tone(s)

  return (
    <div className="flex items-center gap-4">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="rotate-[-90deg]">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            className="stroke-slate-200"
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            className={`${t.ring}`}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className={`text-2xl font-semibold ${t.text}`}>{s.toFixed(1)}%</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        <div className="text-sm font-semibold text-slate-900">Overall compatibility</div>
        <div className="mt-1 text-sm text-slate-600">Based on skill overlap between your resume and the job post.</div>
        <div className={`mt-3 inline-flex items-center rounded-xl border px-2.5 py-1 text-xs font-semibold text-slate-700 ${t.badge}`}>
          Tip: add missing skills with proof (projects, bullets, coursework)
        </div>
      </div>
    </div>
  )
}


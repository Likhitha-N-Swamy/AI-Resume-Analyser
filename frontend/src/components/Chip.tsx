export function Chip({
  label,
  tone = 'slate',
}: {
  label: string
  tone?: 'slate' | 'green' | 'amber' | 'red' | 'blue'
}) {
  const classes =
    tone === 'green'
      ? 'border-green-200 bg-green-50 text-green-800'
      : tone === 'amber'
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : tone === 'red'
          ? 'border-red-200 bg-red-50 text-red-800'
          : tone === 'blue'
            ? 'border-blue-200 bg-blue-50 text-blue-800'
            : 'border-slate-200 bg-slate-50 text-slate-800'

  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${classes}`}>{label}</span>
}


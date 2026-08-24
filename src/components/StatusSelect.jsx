import { PROJECT_STATUSES, STATUS_LABELS } from '../lib/constants'

const STATUS_STYLES = {
  prospect: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  active: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  paused: 'bg-amber-50 text-amber-700 border-amber-200',
  done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
}

export function StatusSelect({ status, onChange, className = '' }) {
  return (
    <select
      value={status}
      onChange={(event) => onChange(event.target.value)}
      onClick={(event) => event.stopPropagation()}
      className={`cursor-pointer rounded-full border px-2 py-0.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-300 ${STATUS_STYLES[status]} ${className}`}
    >
      {PROJECT_STATUSES.map((value) => (
        <option key={value} value={value}>
          {STATUS_LABELS[value]}
        </option>
      ))}
    </select>
  )
}

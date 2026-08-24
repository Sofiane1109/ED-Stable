import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { PROJECT_STATUSES, STATUS_LABELS } from '../lib/constants'

const STATUS_STYLES = {
  prospect: { badge: 'bg-neutral-100 text-neutral-600 border-neutral-200', dot: 'bg-neutral-400' },
  active: { badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500' },
  paused: { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  done: { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
}

export function StatusDropdown({ status, onChange, className = '' }) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`relative inline-block ${className}`} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          setOpen((value) => !value)
        }}
        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium hover:brightness-95 ${STATUS_STYLES[status].badge}`}
      >
        {STATUS_LABELS[status]}
        <ChevronDown size={12} />
      </button>

      {open && (
        <div
          onClick={(event) => event.stopPropagation()}
          className="absolute left-0 top-full z-10 mt-1 w-32 rounded-md border border-neutral-200 bg-white py-1 shadow-sm"
        >
          {PROJECT_STATUSES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                onChange(value)
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-50"
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_STYLES[value].dot}`} />
              <span className="flex-1">{STATUS_LABELS[value]}</span>
              {value === status && <Check size={12} className="shrink-0 text-neutral-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

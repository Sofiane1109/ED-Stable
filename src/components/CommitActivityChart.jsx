import { useState } from 'react'
import { formatDueDate } from '../lib/time'

export function CommitActivityChart({ dailyCounts }) {
  const [hoveredDate, setHoveredDate] = useState(null)
  const max = Math.max(1, ...dailyCounts.map((day) => day.count))
  const hovered = dailyCounts.find((day) => day.date === hoveredDate)

  return (
    <div className="mt-4">
      <div className="flex h-16 gap-[2px]">
        {dailyCounts.map((day) => {
          const heightPct = day.count === 0 ? 0 : Math.max((day.count / max) * 100, 12)
          const isHovered = hoveredDate === day.date

          return (
            <div
              key={day.date}
              className="group relative flex flex-1 flex-col justify-end"
              onMouseEnter={() => setHoveredDate(day.date)}
              onMouseLeave={() => setHoveredDate(null)}
              onFocus={() => setHoveredDate(day.date)}
              onBlur={() => setHoveredDate(null)}
              tabIndex={0}
            >
              {isHovered && (
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 w-max -translate-x-1/2 rounded-md border border-neutral-200 bg-white px-2 py-1 text-[11px] shadow-sm">
                  <span className="font-semibold text-neutral-900">{hovered.count}</span>
                  <span className="ml-1 text-neutral-500">commit{hovered.count === 1 ? '' : 's'}</span>
                  <div className="text-neutral-400">{formatDueDate(hovered.date)}</div>
                </div>
              )}
              <div
                className={`mx-auto w-full max-w-[10px] rounded-t transition-colors ${
                  day.count === 0 ? 'bg-neutral-100' : isHovered ? 'bg-indigo-600' : 'bg-indigo-500'
                }`}
                style={{ height: day.count === 0 ? '2px' : `${heightPct}%` }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-neutral-400">
        <span>{formatDueDate(dailyCounts[0]?.date)}</span>
        <span>Today</span>
      </div>
    </div>
  )
}

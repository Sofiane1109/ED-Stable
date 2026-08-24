import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MoreHorizontal, Trash2 } from 'lucide-react'
import { StatusSelect } from './StatusSelect'
import { LinkIcon } from './LinkIcon'
import { formatRelativeTime } from '../lib/time'

function getLastActivity(project) {
  const noteDates = (project.project_notes ?? []).map((note) => note.created_at)
  const latest = [project.created_at, ...noteDates].sort().at(-1)
  return formatRelativeTime(latest)
}

export function ProjectCard({ project, onStatusChange, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="group relative rounded-lg border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300">
      <div className="flex items-start justify-between gap-2">
        <Link to={`/projects/${project.id}`} className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-medium text-neutral-900">{project.name}</h3>
        </Link>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded p-1 text-neutral-400 opacity-0 hover:bg-neutral-100 hover:text-neutral-600 group-hover:opacity-100"
            aria-label="Project actions"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 top-7 z-10 w-32 rounded-md border border-neutral-200 bg-white py-1 shadow-sm"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onDelete(project)
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 size={13} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {project.description && (
        <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{project.description}</p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <StatusSelect status={project.status} onChange={(status) => onStatusChange(project, status)} />

        <div className="flex items-center gap-1.5 text-neutral-400">
          {project.project_links?.map((link) => <LinkIcon key={link.id} type={link.type} size={13} />)}
        </div>
      </div>

      <div className="mt-2 text-[11px] text-neutral-400">Updated {getLastActivity(project)}</div>
    </div>
  )
}

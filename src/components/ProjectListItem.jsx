import { useNavigate } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { StatusDropdown } from './StatusDropdown'
import { LinkIcon } from './LinkIcon'
import { formatDueDate, formatRelativeTime } from '../lib/time'

function getLastActivity(project) {
  const noteDates = (project.project_notes ?? []).map((note) => note.created_at)
  const latest = [project.created_at, ...noteDates].sort().at(-1)
  return formatRelativeTime(latest)
}

export function ProjectListItem({ project, onStatusChange, onDelete }) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group cursor-pointer rounded-lg border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 truncate text-sm font-medium text-neutral-900">{project.name}</h3>
        <div className="flex shrink-0 items-center gap-1.5">
          <StatusDropdown status={project.status} onChange={(status) => onStatusChange(project, status)} />
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onDelete(project)
            }}
            className="rounded p-1 text-neutral-400 hover:bg-red-50 hover:text-red-600"
            aria-label="Delete project"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {project.description && <p className="mt-1 text-xs text-neutral-500">{project.description}</p>}

      {project.project_links?.length > 0 && (
        <div className="mt-2 flex items-center gap-2 text-neutral-400">
          {project.project_links.map((link) => (
            <LinkIcon key={link.id} type={link.type} size={13} />
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-400">
        <span>Updated {getLastActivity(project)}</span>
        <span>{project.due_date ? `Due ${formatDueDate(project.due_date)}` : 'No due date'}</span>
      </div>
    </div>
  )
}

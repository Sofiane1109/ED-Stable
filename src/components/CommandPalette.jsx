import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { useProjects } from '../hooks/useProjects'
import { STATUS_LABELS } from '../lib/constants'

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { projects } = useProjects()
  const navigate = useNavigate()

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset search input when the palette closes
      setQuery('')
    }
  }, [open])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    const matches = term ? projects.filter((project) => project.name.toLowerCase().includes(term)) : projects
    return matches.slice(0, 8)
  }, [projects, query])

  if (!open) return null

  const goToProject = (id) => {
    setOpen(false)
    navigate(`/projects/${id}`)
  }

  const createProject = () => {
    setOpen(false)
    navigate('/?new=1')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-24"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-lg border border-neutral-200 bg-white shadow-sm"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2.5">
          <Search size={14} className="text-neutral-400" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects..."
            className="w-full text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
          />
        </div>

        <div className="max-h-80 overflow-y-auto py-1">
          <button
            type="button"
            onClick={createProject}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-indigo-600 hover:bg-neutral-50"
          >
            <Plus size={14} />
            New project
          </button>

          {results.length === 0 ? (
            <p className="px-3 py-2 text-xs text-neutral-400">No projects found.</p>
          ) : (
            results.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => goToProject(project.id)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-neutral-50"
              >
                <span className="truncate text-neutral-800">{project.name}</span>
                <span className="shrink-0 text-xs text-neutral-400">{STATUS_LABELS[project.status]}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

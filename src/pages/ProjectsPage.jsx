import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useProjects } from '../hooks/useProjects'
import { ProjectListItem } from '../components/ProjectListItem'
import { SortableProjectListItem } from '../components/SortableProjectListItem'
import { ProjectFormModal } from '../components/ProjectFormModal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PROJECT_STATUSES, STATUS_LABELS } from '../lib/constants'
import { getLastActivityIso } from '../lib/project'
import { todayISODate } from '../lib/time'

const FILTERS = [{ value: 'all', label: 'All' }, ...PROJECT_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))]

const SORT_OPTIONS = [
  { value: 'custom', label: 'Custom order' },
  { value: 'name', label: 'Name' },
  { value: 'due_date', label: 'Due date' },
  { value: 'activity', label: 'Last activity' },
]

function sortProjects(list, sortBy) {
  if (sortBy === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
  if (sortBy === 'due_date') {
    return [...list].sort((a, b) => {
      if (!a.due_date && !b.due_date) return 0
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return a.due_date.localeCompare(b.due_date)
    })
  }
  if (sortBy === 'activity') {
    return [...list].sort(
      (a, b) => new Date(getLastActivityIso(b)).getTime() - new Date(getLastActivityIso(a)).getTime(),
    )
  }
  return list
}

export function ProjectsPage() {
  const { projects, loading, error, createProject, updateProjectStatus, deleteProject, reorderProjects } = useProjects()
  const [showForm, setShowForm] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('custom')
  const [searchParams, setSearchParams] = useSearchParams()
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time init derived from the URL, not reactive state
      setShowForm(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const searchTerm = search.trim().toLowerCase()
  const statusFiltered = statusFilter === 'all' ? projects : projects.filter((project) => project.status === statusFilter)
  const searched = searchTerm
    ? statusFiltered.filter(
        (project) =>
          project.name.toLowerCase().includes(searchTerm) ||
          (project.description ?? '').toLowerCase().includes(searchTerm),
      )
    : statusFiltered
  const filteredProjects = sortProjects(searched, sortBy)

  const canReorder = statusFilter === 'all' && sortBy === 'custom' && !searchTerm

  const today = todayISODate()
  const activeCount = projects.filter((project) => project.status === 'active').length
  const overdueCount = projects.filter(
    (project) => project.due_date && project.due_date < today && project.status !== 'done',
  ).length
  const tasksInProgress = projects.reduce(
    (sum, project) => sum + (project.project_tasks ?? []).filter((task) => task.status === 'in_progress').length,
    0,
  )

  const handleDelete = async () => {
    if (!pendingDelete) return
    await deleteProject(pendingDelete.id)
    setPendingDelete(null)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = projects.findIndex((project) => project.id === active.id)
    const newIndex = projects.findIndex((project) => project.id === over.id)
    reorderProjects(arrayMove(projects, oldIndex, newIndex).map((project) => project.id))
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">Projects</h1>
          <p className="text-sm text-neutral-500">
            {projects.length} project{projects.length === 1 ? '' : 's'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          <Plus size={15} />
          New project
        </button>
      </div>

      {!loading && !error && projects.length > 0 && (
        <div className="mb-4 flex items-center gap-6 text-xs text-neutral-500">
          <span>
            <span className="font-semibold text-neutral-900">{activeCount}</span> active
          </span>
          <span>
            <span className={`font-semibold ${overdueCount > 0 ? 'text-red-600' : 'text-neutral-900'}`}>{overdueCount}</span>{' '}
            overdue
          </span>
          <span>
            <span className="font-semibold text-neutral-900">{tasksInProgress}</span> tasks in progress
          </span>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-0">
        <div className="flex items-center gap-4">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`border-b-2 px-0.5 pb-2 text-sm font-medium transition-colors ${
                statusFilter === filter.value
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-neutral-400 hover:text-neutral-600'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="mb-2 flex items-center gap-2">
          <div className="relative">
            <Search size={13} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..."
              className="w-44 rounded-md border border-neutral-200 py-1.5 pl-7 pr-2 text-xs text-neutral-900 focus:border-indigo-300 focus:outline-none"
            />
          </div>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="rounded-md border border-neutral-200 px-2 py-1.5 text-xs text-neutral-600 focus:border-indigo-300 focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p className="text-sm text-neutral-400">Loading projects...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && projects.length === 0 && (
        <div className="rounded-lg border border-dashed border-neutral-200 py-16 text-center">
          <p className="text-sm text-neutral-500">No projects yet.</p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Create your first project
          </button>
        </div>
      )}

      {!loading && !error && projects.length > 0 && filteredProjects.length === 0 && (
        <p className="text-sm text-neutral-400">No projects match this view.</p>
      )}

      {!loading && !error && filteredProjects.length > 0 && canReorder && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filteredProjects.map((project) => project.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {filteredProjects.map((project) => (
                <SortableProjectListItem
                  key={project.id}
                  project={project}
                  onStatusChange={(target, status) => updateProjectStatus(target.id, status)}
                  onDelete={setPendingDelete}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {!loading && !error && filteredProjects.length > 0 && !canReorder && (
        <div className="space-y-2">
          {filteredProjects.map((project) => (
            <ProjectListItem
              key={project.id}
              project={project}
              onStatusChange={(target, status) => updateProjectStatus(target.id, status)}
              onDelete={setPendingDelete}
            />
          ))}
        </div>
      )}

      {showForm && <ProjectFormModal onClose={() => setShowForm(false)} onSubmit={createProject} />}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete project"
          message={`Delete "${pendingDelete.name}"? This also removes its links, notes and tasks. This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  )
}

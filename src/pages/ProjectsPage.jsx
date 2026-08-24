import { useState } from 'react'
import { Plus } from 'lucide-react'
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useProjects } from '../hooks/useProjects'
import { ProjectListItem } from '../components/ProjectListItem'
import { SortableProjectListItem } from '../components/SortableProjectListItem'
import { ProjectFormModal } from '../components/ProjectFormModal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PROJECT_STATUSES, STATUS_LABELS } from '../lib/constants'

const FILTERS = [{ value: 'all', label: 'All' }, ...PROJECT_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))]

export function ProjectsPage() {
  const { projects, loading, error, createProject, updateProjectStatus, deleteProject, reorderProjects } = useProjects()
  const [showForm, setShowForm] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const filteredProjects =
    statusFilter === 'all' ? projects : projects.filter((project) => project.status === statusFilter)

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
      <div className="mb-6 flex items-center justify-between">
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

      <div className="mb-4 flex items-center gap-4 border-b border-neutral-200">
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
        <p className="text-sm text-neutral-400">No projects with this status.</p>
      )}

      {!loading && !error && filteredProjects.length > 0 && statusFilter === 'all' && (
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

      {!loading && !error && filteredProjects.length > 0 && statusFilter !== 'all' && (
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

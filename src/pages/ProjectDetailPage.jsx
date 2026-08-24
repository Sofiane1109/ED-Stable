import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Pencil, Trash2, X } from 'lucide-react'
import { useProject } from '../hooks/useProject'
import { useProjectLinks } from '../hooks/useProjectLinks'
import { useProjectNotes } from '../hooks/useProjectNotes'
import { useProjectTasks } from '../hooks/useProjectTasks'
import { StatusDropdown } from '../components/StatusDropdown'
import { LinksSection } from '../components/LinksSection'
import { NotesSection } from '../components/NotesSection'
import { KanbanBoard } from '../components/KanbanBoard'
import { GithubActivityCard } from '../components/GithubActivityCard'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { supabase } from '../lib/supabase'

export function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { project, loading, error, updateProject } = useProject(id)
  const links = useProjectLinks(id)
  const notes = useProjectNotes(id)
  const tasks = useProjectTasks(id)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [editingDescription, setEditingDescription] = useState(false)
  const [descriptionDraft, setDescriptionDraft] = useState('')

  const handleDeleteProject = async () => {
    setDeleting(true)
    const { error: deleteError } = await supabase.from('projects').delete().eq('id', id)
    setDeleting(false)
    if (!deleteError) navigate('/')
  }

  const startEditName = () => {
    setNameDraft(project.name)
    setEditingName(true)
  }

  const saveName = async () => {
    if (nameDraft.trim()) await updateProject({ name: nameDraft.trim() })
    setEditingName(false)
  }

  const startEditDescription = () => {
    setDescriptionDraft(project.description ?? '')
    setEditingDescription(true)
  }

  const saveDescription = async () => {
    await updateProject({ description: descriptionDraft.trim() || null })
    setEditingDescription(false)
  }

  if (loading) {
    return <div className="px-6 py-8 text-sm text-neutral-400 lg:px-10">Loading project...</div>
  }

  if (error || !project) {
    return <div className="px-6 py-8 text-sm text-red-600 lg:px-10">{error ?? 'Project not found'}</div>
  }

  return (
    <div className="px-6 py-8 lg:px-10">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-700"
      >
        <ArrowLeft size={13} />
        Back to projects
      </Link>

      <div className="rounded-lg border border-neutral-200 bg-white p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {editingName ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  saveName()
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  autoFocus
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value)}
                  className="rounded-md border border-neutral-200 px-2 py-1 text-xl font-semibold text-neutral-900 focus:border-indigo-300 focus:outline-none"
                />
                <button type="submit" className="text-emerald-600 hover:text-emerald-700" aria-label="Save name">
                  <Check size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  className="text-neutral-400 hover:text-neutral-600"
                  aria-label="Cancel"
                >
                  <X size={16} />
                </button>
              </form>
            ) : (
              <button type="button" onClick={startEditName} className="group/name flex min-w-0 items-center gap-1.5 text-left">
                <h1 className="truncate text-xl font-semibold text-neutral-900">{project.name}</h1>
                <Pencil size={13} className="shrink-0 text-neutral-300 opacity-0 group-hover/name:opacity-100" />
              </button>
            )}
            <p className="mt-0.5 text-xs text-neutral-400">/{project.slug}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <StatusDropdown status={project.status} onChange={(status) => updateProject({ status })} />
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-md p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
              aria-label="Delete project"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {editingDescription ? (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              saveDescription()
            }}
            className="mt-3 space-y-2"
          >
            <textarea
              autoFocus
              value={descriptionDraft}
              onChange={(event) => setDescriptionDraft(event.target.value)}
              rows={3}
              className="w-full rounded-md border border-neutral-200 px-2.5 py-1.5 text-sm text-neutral-900 focus:border-indigo-300 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDescription(false)}
                className="rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={startEditDescription}
            className="group/desc mt-3 flex w-full items-start gap-1.5 text-left"
          >
            <p className={`text-sm ${project.description ? 'text-neutral-600' : 'text-neutral-400 italic'}`}>
              {project.description || 'Add a description...'}
            </p>
            <Pencil size={13} className="mt-0.5 shrink-0 text-neutral-300 opacity-0 group-hover/desc:opacity-100" />
          </button>
        )}

        <label className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
          Due date
          <input
            type="date"
            value={project.due_date ?? ''}
            onChange={(event) => updateProject({ due_date: event.target.value || null })}
            className="rounded-md border border-neutral-200 px-2 py-1 text-xs text-neutral-700 focus:border-indigo-300 focus:outline-none"
          />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LinksSection links={links} />
        <NotesSection notes={notes} />
      </div>

      <div className="mt-6">
        <h2 className="mb-2 text-sm font-medium text-neutral-900">Tasks</h2>
        <KanbanBoard tasks={tasks} />
      </div>

      <div className="mt-6">
        <GithubActivityCard githubUrl={links.links.find((link) => link.type === 'github')?.url} />
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete project"
          message={`Delete "${project.name}"? This also removes its links, notes and tasks. This cannot be undone.`}
          confirmLabel={deleting ? 'Deleting...' : 'Delete'}
          onConfirm={handleDeleteProject}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  )
}

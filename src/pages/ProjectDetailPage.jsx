import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { useProject } from '../hooks/useProject'
import { useProjectLinks } from '../hooks/useProjectLinks'
import { useProjectNotes } from '../hooks/useProjectNotes'
import { StatusSelect } from '../components/StatusSelect'
import { LinksSection } from '../components/LinksSection'
import { NotesSection } from '../components/NotesSection'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { supabase } from '../lib/supabase'

export function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { project, loading, error, updateProject } = useProject(id)
  const links = useProjectLinks(id)
  const notes = useProjectNotes(id)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDeleteProject = async () => {
    setDeleting(true)
    const { error: deleteError } = await supabase.from('projects').delete().eq('id', id)
    setDeleting(false)
    if (!deleteError) navigate('/')
  }

  if (loading) {
    return <div className="mx-auto max-w-4xl px-6 py-8 text-sm text-neutral-400">Loading project...</div>
  }

  if (error || !project) {
    return <div className="mx-auto max-w-4xl px-6 py-8 text-sm text-red-600">{error ?? 'Project not found'}</div>
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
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
            <h1 className="truncate text-xl font-semibold text-neutral-900">{project.name}</h1>
            <p className="mt-0.5 text-xs text-neutral-400">/{project.slug}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusSelect status={project.status} onChange={(status) => updateProject({ status })} />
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

        {project.description && <p className="mt-3 text-sm text-neutral-600">{project.description}</p>}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LinksSection links={links} />
        <NotesSection notes={notes} />
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete project"
          message={`Delete "${project.name}"? This also removes its links and notes. This cannot be undone.`}
          confirmLabel={deleting ? 'Deleting...' : 'Delete'}
          onConfirm={handleDeleteProject}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  )
}

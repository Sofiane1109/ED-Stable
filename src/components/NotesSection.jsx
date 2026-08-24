import { useState } from 'react'
import { Check, Pencil, Trash2, X } from 'lucide-react'
import { formatRelativeTime } from '../lib/time'

export function NotesSection({ notes }) {
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const [editingId, setEditingId] = useState(null)
  const [editContent, setEditContent] = useState('')
  const [editSubmitting, setEditSubmitting] = useState(false)
  const [editError, setEditError] = useState(null)

  const handleAdd = async (event) => {
    event.preventDefault()
    if (!content.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await notes.addNote(content.trim())
      setContent('')
    } catch (addError) {
      setError(addError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (note) => {
    setEditingId(note.id)
    setEditContent(note.content)
    setEditError(null)
  }

  const handleEditSubmit = async (event) => {
    event.preventDefault()
    if (!editContent.trim()) return
    setEditSubmitting(true)
    setEditError(null)
    try {
      await notes.updateNote(editingId, editContent.trim())
      setEditingId(null)
    } catch (updateError) {
      setEditError(updateError.message)
    } finally {
      setEditSubmitting(false)
    }
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-medium text-neutral-900">Notes</h2>

      <form onSubmit={handleAdd} className="mb-3 space-y-2">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Add a note..."
          rows={2}
          className="w-full rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900 focus:border-indigo-300 focus:outline-none focus:ring-1 focus:ring-indigo-200"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {submitting ? 'Adding...' : 'Add note'}
          </button>
        </div>
      </form>

      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}

      {notes.notes.length === 0 ? (
        <p className="text-xs text-neutral-400">No notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {notes.notes.map((note) =>
            editingId === note.id ? (
              <li key={note.id} className="rounded-md border border-neutral-100 px-2.5 py-2">
                <form onSubmit={handleEditSubmit} className="space-y-2">
                  <textarea
                    autoFocus
                    value={editContent}
                    onChange={(event) => setEditContent(event.target.value)}
                    rows={2}
                    className="w-full rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900 focus:border-indigo-300 focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="text-neutral-400 hover:text-neutral-600"
                      aria-label="Cancel edit"
                    >
                      <X size={14} />
                    </button>
                    <button
                      type="submit"
                      disabled={editSubmitting}
                      className="text-emerald-600 hover:text-emerald-700 disabled:opacity-50"
                      aria-label="Save note"
                    >
                      <Check size={14} />
                    </button>
                  </div>
                </form>
                {editError && <p className="mt-1 text-xs text-red-600">{editError}</p>}
              </li>
            ) : (
              <li key={note.id} className="group rounded-md border border-neutral-100 px-2.5 py-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="whitespace-pre-wrap text-xs text-neutral-700">{note.content}</p>
                  <div className="flex shrink-0 items-center gap-1.5 opacity-0 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => startEdit(note)}
                      className="text-neutral-300 hover:text-indigo-600"
                      aria-label="Edit note"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => notes.deleteNote(note.id)}
                      className="text-neutral-300 hover:text-red-600"
                      aria-label="Delete note"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-[11px] text-neutral-400">{formatRelativeTime(note.created_at)}</p>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}

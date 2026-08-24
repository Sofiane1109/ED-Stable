import { useState } from 'react'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { LinkIcon } from './LinkIcon'
import { LINK_TYPES, LINK_TYPE_LABELS } from '../lib/constants'

const editInputClass =
  'rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-900 focus:border-indigo-300 focus:outline-none'

export function LinksSection({ links }) {
  const [showForm, setShowForm] = useState(false)
  const [type, setType] = useState(LINK_TYPES[0])
  const [url, setUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const [editingId, setEditingId] = useState(null)
  const [editType, setEditType] = useState(LINK_TYPES[0])
  const [editUrl, setEditUrl] = useState('')
  const [editSubmitting, setEditSubmitting] = useState(false)
  const [editError, setEditError] = useState(null)

  const handleAdd = async (event) => {
    event.preventDefault()
    if (!url.trim()) return
    setSubmitting(true)
    setError(null)
    try {
      await links.addLink({ type, url: url.trim() })
      setUrl('')
      setShowForm(false)
    } catch (addError) {
      setError(addError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const startEdit = (link) => {
    setEditingId(link.id)
    setEditType(link.type)
    setEditUrl(link.url)
    setEditError(null)
  }

  const handleEditSubmit = async (event) => {
    event.preventDefault()
    if (!editUrl.trim()) return
    setEditSubmitting(true)
    setEditError(null)
    try {
      await links.updateLink(editingId, { type: editType, url: editUrl.trim() })
      setEditingId(null)
    } catch (updateError) {
      setEditError(updateError.message)
    } finally {
      setEditSubmitting(false)
    }
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-neutral-900">Links</h2>
        <button
          type="button"
          onClick={() => setShowForm((open) => !open)}
          className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500"
        >
          <Plus size={13} />
          Add link
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="mb-3 flex items-center gap-2">
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="rounded-md border border-neutral-200 px-2 py-1.5 text-xs text-neutral-700 focus:border-indigo-300 focus:outline-none"
          >
            {LINK_TYPES.map((value) => (
              <option key={value} value={value}>
                {LINK_TYPE_LABELS[value]}
              </option>
            ))}
          </select>
          <input
            autoFocus
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://..."
            required
            className="flex-1 rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900 focus:border-indigo-300 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            Add
          </button>
        </form>
      )}

      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}

      {links.links.length === 0 ? (
        <p className="text-xs text-neutral-400">No links yet.</p>
      ) : (
        <ul className="space-y-1.5">
          {links.links.map((link) =>
            editingId === link.id ? (
              <li key={link.id}>
                <form onSubmit={handleEditSubmit} className="flex items-center gap-2 rounded-md bg-neutral-50 px-2 py-1.5">
                  <select
                    value={editType}
                    onChange={(event) => setEditType(event.target.value)}
                    className={editInputClass}
                  >
                    {LINK_TYPES.map((value) => (
                      <option key={value} value={value}>
                        {LINK_TYPE_LABELS[value]}
                      </option>
                    ))}
                  </select>
                  <input
                    autoFocus
                    value={editUrl}
                    onChange={(event) => setEditUrl(event.target.value)}
                    required
                    className={`flex-1 ${editInputClass}`}
                  />
                  <button
                    type="submit"
                    disabled={editSubmitting}
                    className="text-emerald-600 hover:text-emerald-700 disabled:opacity-50"
                    aria-label="Save link"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-neutral-400 hover:text-neutral-600"
                    aria-label="Cancel edit"
                  >
                    <X size={14} />
                  </button>
                </form>
                {editError && <p className="mt-1 text-xs text-red-600">{editError}</p>}
              </li>
            ) : (
              <li key={link.id} className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-neutral-50">
                <LinkIcon type={link.type} size={14} />
                <span className="w-14 shrink-0 text-xs font-medium text-neutral-500">
                  {LINK_TYPE_LABELS[link.type]}
                </span>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-xs text-neutral-700 hover:text-indigo-600"
                >
                  {link.url}
                </a>
                <button
                  type="button"
                  onClick={() => startEdit(link)}
                  className="text-neutral-300 opacity-0 hover:text-indigo-600 group-hover:opacity-100"
                  aria-label="Edit link"
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => links.deleteLink(link.id)}
                  className="text-neutral-300 opacity-0 hover:text-red-600 group-hover:opacity-100"
                  aria-label="Delete link"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  )
}

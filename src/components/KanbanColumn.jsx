import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { Plus } from 'lucide-react'
import { TaskCard } from './TaskCard'
import { TASK_STATUS_LABELS, TASK_STATUS_STYLES } from '../lib/constants'

export function KanbanColumn({ status, tasksList, onAddTask, onDeleteTask }) {
  const { setNodeRef } = useDroppable({ id: status })
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!title.trim()) return
    await onAddTask(title.trim())
    setTitle('')
  }

  const styles = TASK_STATUS_STYLES[status]

  return (
    <div className={`rounded-lg border border-t-2 border-neutral-200 bg-neutral-50 p-3 ${styles.border}`}>
      <div className="mb-2 flex items-center justify-between">
        <h3 className={`flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide ${styles.text}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
          {TASK_STATUS_LABELS[status]} <span className="text-neutral-400">({tasksList.length})</span>
        </h3>
        <button
          type="button"
          onClick={() => setShowForm((open) => !open)}
          className="text-neutral-400 hover:text-indigo-600"
          aria-label="Add task"
        >
          <Plus size={14} />
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-2">
          <input
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={() => {
              if (!title.trim()) setShowForm(false)
            }}
            placeholder="Task title..."
            className="w-full rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-900 focus:border-indigo-300 focus:outline-none"
          />
        </form>
      )}

      <div ref={setNodeRef} className="min-h-[32px] space-y-1.5">
        {tasksList.map((task) => (
          <TaskCard key={task.id} task={task} onDelete={() => onDeleteTask(task.id)} />
        ))}
      </div>
    </div>
  )
}

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { X } from 'lucide-react'

export function TaskCard({ task, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group flex items-start justify-between gap-2 rounded-md border border-neutral-200 bg-white px-2.5 py-2 text-xs text-neutral-700 shadow-sm"
    >
      <span className="min-w-0 flex-1 break-words">{task.title}</span>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onDelete()
        }}
        className="shrink-0 text-neutral-300 opacity-0 hover:text-red-600 group-hover:opacity-100"
        aria-label="Delete task"
      >
        <X size={13} />
      </button>
    </div>
  )
}

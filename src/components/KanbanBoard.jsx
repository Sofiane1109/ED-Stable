import { closestCorners, DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { KanbanColumn } from './KanbanColumn'
import { TASK_STATUSES } from '../lib/constants'

export function KanbanBoard({ tasks }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const columns = TASK_STATUSES.reduce((acc, status) => {
    acc[status] = tasks.tasks.filter((task) => task.status === status).sort((a, b) => a.position - b.position)
    return acc
  }, {})

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over) return

    const activeTask = tasks.tasks.find((task) => task.id === active.id)
    if (!activeTask) return

    const overTask = tasks.tasks.find((task) => task.id === over.id)
    const targetStatus = overTask ? overTask.status : over.id
    const columnTasks = columns[targetStatus] ?? []
    const targetIndex = overTask ? columnTasks.findIndex((task) => task.id === over.id) : columnTasks.length

    if (targetStatus === activeTask.status) {
      const currentIndex = columnTasks.findIndex((task) => task.id === active.id)
      if (currentIndex === targetIndex) return
    }

    tasks.moveTask(active.id, targetStatus, targetIndex)
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {TASK_STATUSES.map((status) => (
          <SortableContext key={status} items={columns[status].map((task) => task.id)} strategy={verticalListSortingStrategy}>
            <KanbanColumn
              status={status}
              tasksList={columns[status]}
              onAddTask={(title) => tasks.addTask(title, status)}
              onDeleteTask={tasks.deleteTask}
            />
          </SortableContext>
        ))}
      </div>
    </DndContext>
  )
}

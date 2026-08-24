import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProjectTasks(projectId) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTasks = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('project_tasks')
      .select('*')
      .eq('project_id', projectId)
      .order('position', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setError(null)
      setTasks(data)
    }
    setLoading(false)
  }, [projectId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, setState happens after the await
    fetchTasks()
  }, [fetchTasks])

  const addTask = useCallback(
    async (title, status = 'todo') => {
      const columnSize = tasks.filter((task) => task.status === status).length
      const { data, error } = await supabase
        .from('project_tasks')
        .insert({ project_id: projectId, title, status, position: columnSize })
        .select()
        .single()
      if (error) throw new Error(error.message)
      setTasks((current) => [...current, data])
      return data
    },
    [projectId, tasks],
  )

  const deleteTask = useCallback(async (taskId) => {
    const { error } = await supabase.from('project_tasks').delete().eq('id', taskId)
    if (error) throw new Error(error.message)
    setTasks((current) => current.filter((task) => task.id !== taskId))
  }, [])

  const moveTask = useCallback((taskId, targetStatus, targetIndex) => {
    setTasks((current) => {
      const task = current.find((item) => item.id === taskId)
      if (!task) return current

      const withoutTask = current.filter((item) => item.id !== taskId)
      const destColumn = withoutTask
        .filter((item) => item.status === targetStatus)
        .sort((a, b) => a.position - b.position)
      destColumn.splice(targetIndex, 0, { ...task, status: targetStatus })

      const otherColumns = withoutTask.filter((item) => item.status !== targetStatus)
      const reindexedDest = destColumn.map((item, index) => ({ ...item, position: index }))

      const changed = reindexedDest.filter((item) => {
        const original = current.find((c) => c.id === item.id)
        return !original || original.status !== item.status || original.position !== item.position
      })
      Promise.all(
        changed.map((item) =>
          supabase.from('project_tasks').update({ status: item.status, position: item.position }).eq('id', item.id),
        ),
      ).catch((persistError) => setError(persistError.message))

      return [...otherColumns, ...reindexedDest]
    })
  }, [])

  return { tasks, loading, error, addTask, deleteTask, moveTask }
}

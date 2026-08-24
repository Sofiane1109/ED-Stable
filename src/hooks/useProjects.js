import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const PROJECT_LIST_SELECT = '*, project_links(id, type, url), project_notes(created_at), project_tasks(status)'

export function useProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select(PROJECT_LIST_SELECT)
      .order('position', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setError(null)
      setProjects(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, setState happens after the await
    fetchProjects()
  }, [fetchProjects])

  const createProject = useCallback(
    async (project) => {
      const nextPosition = projects.reduce((max, current) => Math.max(max, current.position ?? 0), -1) + 1
      const { data, error } = await supabase
        .from('projects')
        .insert({ ...project, position: nextPosition })
        .select(PROJECT_LIST_SELECT)
        .single()
      if (error) throw new Error(error.message)
      setProjects((current) => [...current, data])
      return data
    },
    [projects],
  )

  const updateProjectStatus = useCallback(async (projectId, status) => {
    const { data, error } = await supabase
      .from('projects')
      .update({ status })
      .eq('id', projectId)
      .select(PROJECT_LIST_SELECT)
      .single()
    if (error) throw new Error(error.message)
    setProjects((current) => current.map((project) => (project.id === projectId ? data : project)))
    return data
  }, [])

  const deleteProject = useCallback(async (projectId) => {
    const { error } = await supabase.from('projects').delete().eq('id', projectId)
    if (error) throw new Error(error.message)
    setProjects((current) => current.filter((project) => project.id !== projectId))
  }, [])

  const reorderProjects = useCallback((orderedIds) => {
    setProjects((current) => {
      const byId = new Map(current.map((project) => [project.id, project]))
      return orderedIds.map((id, index) => ({ ...byId.get(id), position: index }))
    })
    Promise.all(
      orderedIds.map((id, index) => supabase.from('projects').update({ position: index }).eq('id', id)),
    ).catch((persistError) => setError(persistError.message))
  }, [])

  return {
    projects,
    loading,
    error,
    refetch: fetchProjects,
    createProject,
    updateProjectStatus,
    deleteProject,
    reorderProjects,
  }
}

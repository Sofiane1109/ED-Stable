import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const PROJECT_LIST_SELECT = '*, project_links(id, type, url), project_notes(created_at)'

export function useProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select(PROJECT_LIST_SELECT)
      .order('created_at', { ascending: false })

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

  const createProject = useCallback(async (project) => {
    const { data, error } = await supabase
      .from('projects')
      .insert(project)
      .select(PROJECT_LIST_SELECT)
      .single()
    if (error) throw new Error(error.message)
    setProjects((current) => [data, ...current])
    return data
  }, [])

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

  return {
    projects,
    loading,
    error,
    refetch: fetchProjects,
    createProject,
    updateProjectStatus,
    deleteProject,
  }
}

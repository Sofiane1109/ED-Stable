import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProject(projectId) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProject = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single()

    if (error) {
      setError(error.message)
    } else {
      setError(null)
      setProject(data)
    }
    setLoading(false)
  }, [projectId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, setState happens after the await
    fetchProject()
  }, [fetchProject])

  const updateProject = useCallback(
    async (updates) => {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', projectId)
        .select()
        .single()
      if (error) throw new Error(error.message)
      setProject(data)
      return data
    },
    [projectId],
  )

  return { project, loading, error, refetch: fetchProject, updateProject }
}

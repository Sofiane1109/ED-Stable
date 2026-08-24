import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProjectLinks(projectId) {
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchLinks = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('project_links')
      .select('*')
      .eq('project_id', projectId)
      .order('type', { ascending: true })

    if (error) {
      setError(error.message)
    } else {
      setError(null)
      setLinks(data)
    }
    setLoading(false)
  }, [projectId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, setState happens after the await
    fetchLinks()
  }, [fetchLinks])

  const addLink = useCallback(
    async (link) => {
      const { data, error } = await supabase
        .from('project_links')
        .insert({ ...link, project_id: projectId })
        .select()
        .single()
      if (error) throw new Error(error.message)
      setLinks((current) => [...current, data])
      return data
    },
    [projectId],
  )

  const updateLink = useCallback(async (linkId, updates) => {
    const { data, error } = await supabase
      .from('project_links')
      .update(updates)
      .eq('id', linkId)
      .select()
      .single()
    if (error) throw new Error(error.message)
    setLinks((current) => current.map((link) => (link.id === linkId ? data : link)))
    return data
  }, [])

  const deleteLink = useCallback(async (linkId) => {
    const { error } = await supabase.from('project_links').delete().eq('id', linkId)
    if (error) throw new Error(error.message)
    setLinks((current) => current.filter((link) => link.id !== linkId))
  }, [])

  return { links, loading, error, addLink, updateLink, deleteLink }
}

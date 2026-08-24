import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useProjectNotes(projectId) {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchNotes = useCallback(async () => {
    if (!projectId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('project_notes')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setError(null)
      setNotes(data)
    }
    setLoading(false)
  }, [projectId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, setState happens after the await
    fetchNotes()
  }, [fetchNotes])

  const addNote = useCallback(
    async (content) => {
      const { data, error } = await supabase
        .from('project_notes')
        .insert({ project_id: projectId, content })
        .select()
        .single()
      if (error) throw new Error(error.message)
      setNotes((current) => [data, ...current])
      return data
    },
    [projectId],
  )

  const updateNote = useCallback(async (noteId, content) => {
    const { data, error } = await supabase
      .from('project_notes')
      .update({ content })
      .eq('id', noteId)
      .select()
      .single()
    if (error) throw new Error(error.message)
    setNotes((current) => current.map((note) => (note.id === noteId ? data : note)))
    return data
  }, [])

  const deleteNote = useCallback(async (noteId) => {
    const { error } = await supabase.from('project_notes').delete().eq('id', noteId)
    if (error) throw new Error(error.message)
    setNotes((current) => current.filter((note) => note.id !== noteId))
  }, [])

  return { notes, loading, error, addNote, updateNote, deleteNote }
}

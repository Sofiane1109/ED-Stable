import { useEffect, useState } from 'react'
import { fetchGithubActivity, parseGithubUrl } from '../lib/github'

export function useGithubActivity(githubUrl) {
  const [activity, setActivity] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const parsed = githubUrl ? parseGithubUrl(githubUrl) : null

    if (!parsed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset derived from a prop with no valid value, not reactive state
      setActivity(null)
      setError(null)
      setLoading(false)
      return
    }

    let cancelled = false

    async function run() {
      setLoading(true)
      try {
        const data = await fetchGithubActivity(parsed.owner, parsed.repo)
        if (!cancelled) {
          setActivity(data)
          setError(null)
        }
      } catch (fetchError) {
        if (!cancelled) setError(fetchError.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    run()

    return () => {
      cancelled = true
    }
  }, [githubUrl])

  return { activity, loading, error }
}

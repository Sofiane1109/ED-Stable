import { useGithubActivity } from '../hooks/useGithubActivity'
import { formatRelativeTime } from '../lib/time'
import { CommitActivityChart } from './CommitActivityChart'

export function GithubActivityCard({ githubUrl }) {
  const { activity, loading, error } = useGithubActivity(githubUrl)

  if (!githubUrl) return null

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-4">
      <h2 className="text-sm font-medium text-neutral-900">GitHub activity</h2>
      {loading && <p className="mt-3 text-xs text-neutral-400">Loading...</p>}
      {error && <p className="mt-3 text-xs text-neutral-400">Unable to load activity ({error}).</p>}
      {activity && (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-neutral-600">
            <span>Last commit {activity.lastCommitAt ? formatRelativeTime(activity.lastCommitAt) : 'never'}</span>
            <span>
              {activity.commitsThisWeek} commit{activity.commitsThisWeek === 1 ? '' : 's'} this week
            </span>
            <span>{activity.streak}-day streak</span>
          </div>
          <CommitActivityChart dailyCounts={activity.dailyCounts} />
        </>
      )}
    </section>
  )
}

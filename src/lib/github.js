const GITHUB_API = 'https://api.github.com'

export function parseGithubUrl(url) {
  try {
    const parsed = new URL(url)
    if (!parsed.hostname.includes('github.com')) return null
    const [owner, repo] = parsed.pathname
      .replace(/^\//, '')
      .replace(/\.git$/, '')
      .split('/')
    if (!owner || !repo) return null
    return { owner, repo }
  } catch {
    return null
  }
}

function daysAgoISO(days) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString()
}

function computeStreak(commitDates) {
  const days = new Set(commitDates.map((iso) => new Date(iso).toDateString()))
  let streak = 0
  const cursor = new Date()
  if (!days.has(cursor.toDateString())) {
    cursor.setDate(cursor.getDate() - 1)
  }
  while (days.has(cursor.toDateString())) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

function buildDailyBuckets(commitDates, days) {
  const counts = new Map()
  commitDates.forEach((iso) => {
    const key = new Date(iso).toISOString().slice(0, 10)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  })

  const buckets = []
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const key = date.toISOString().slice(0, 10)
    buckets.push({ date: key, count: counts.get(key) ?? 0 })
  }
  return buckets
}

export async function fetchGithubActivity(owner, repo) {
  const response = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/commits?since=${daysAgoISO(90)}&per_page=100`,
    { headers: { Accept: 'application/vnd.github+json' } },
  )

  if (!response.ok) {
    if (response.status === 404) throw new Error('repository not found or private')
    if (response.status === 403) throw new Error('rate limited, try again later')
    throw new Error('failed to load')
  }

  const commits = await response.json()
  const dates = commits.map((commit) => commit.commit.author.date)
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const commitsThisWeek = dates.filter((date) => new Date(date).getTime() >= weekAgo).length

  return {
    lastCommitAt: dates[0] ?? null,
    commitsThisWeek,
    streak: computeStreak(dates),
    dailyCounts: buildDailyBuckets(dates, 30),
  }
}

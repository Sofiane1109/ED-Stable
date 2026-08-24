import { Database, ExternalLink, FolderGit2, Server } from 'lucide-react'

const ICONS = {
  github: FolderGit2,
  live: ExternalLink,
  host: Server,
  db: Database,
}

export function LinkIcon({ type, size = 14 }) {
  const Icon = ICONS[type] ?? ExternalLink
  return <Icon size={size} />
}

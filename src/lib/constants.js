export const PROJECT_STATUSES = ['prospect', 'active', 'paused', 'done']

export const STATUS_LABELS = {
  prospect: 'Prospect',
  active: 'Active',
  paused: 'Paused',
  done: 'Done',
}

export const LINK_TYPES = ['github', 'live', 'host', 'db']

export const LINK_TYPE_LABELS = {
  github: 'GitHub',
  live: 'Live',
  host: 'Host',
  db: 'Database',
}

export const TASK_STATUSES = ['todo', 'in_progress', 'done']

export const TASK_STATUS_LABELS = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
}

export const TASK_STATUS_STYLES = {
  todo: { border: 'border-t-neutral-300', dot: 'bg-neutral-400', text: 'text-neutral-500' },
  in_progress: { border: 'border-t-indigo-400', dot: 'bg-indigo-500', text: 'text-indigo-600' },
  done: { border: 'border-t-emerald-400', dot: 'bg-emerald-500', text: 'text-emerald-600' },
}

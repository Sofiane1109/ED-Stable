import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export function AppShell({ children }) {
  const { user, signOut } = useAuth()

  return (
    <>
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link to="/" className="text-sm font-semibold text-neutral-900">
            Stable
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-400">{user?.email}</span>
            <button
              type="button"
              onClick={signOut}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
            >
              <LogOut size={13} />
              Sign out
            </button>
          </div>
        </div>
      </header>
      {children}
    </>
  )
}

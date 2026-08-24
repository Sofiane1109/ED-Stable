import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { CommandPalette } from './CommandPalette'
import banner from '../assets/banner_stable.png'

export function AppShell({ children }) {
  const { user, signOut } = useAuth()

  return (
    <>
      <header className="border-b border-neutral-200 bg-white">
        <div className="flex items-center justify-between px-6 py-3 lg:px-10">
          <Link to="/">
            <img src={banner} alt="Stable" className="h-6 w-auto" />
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
      <CommandPalette />
      {children}
    </>
  )
}

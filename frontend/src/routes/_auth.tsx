import { createFileRoute, Outlet, redirect, useRouterState } from '@tanstack/react-router'
import { useAuth } from '@/lib/auth-context'
import { useState } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { AdminBanner } from '@/components/layout/AdminBanner'
import { TOTPSetupDialog } from '@/components/layout/TOTPSetupDialog'
import { OfflineBanner } from '@/components/layout/OfflineBanner'
import { PlaylistProvider, usePlaylist } from '@/lib/playlist-context'
import { cn } from '@/lib/utils'
import { ChatPushRegistration } from '@/components/rooms/ChatPushNotifications'

// All authenticated routes live under this layout route.
// The _auth prefix means this is a pathless layout route.
export const Route = createFileRoute('/_auth')({
  beforeLoad: async () => {
    // If no user in context, redirect to login
    // (The AuthProvider fetches the user; this route reads from context via a custom approach)
    // We do a lightweight auth check using the API directly
    try {
      const { api } = await import('@/lib/api')
      await api.get('/api/v1/me')
    } catch {
      throw redirect({ to: '/login' })
    }
  },
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <PlaylistProvider>
      <AuthLayoutContent />
    </PlaylistProvider>
  )
}

function AuthLayoutContent() {
  const { user, refetch } = useAuth()
  const { activePlaylistId } = usePlaylist()
  const isRoomsRoute = useRouterState({ select: state => state.location.pathname.startsWith('/rooms') })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem('sharedrive.sidebarCollapsed') === 'true')
  const [playerTarget, setPlayerTarget] = useState<HTMLDivElement | null>(null)
  const toggleSidebar = () => setSidebarCollapsed(value => {
    localStorage.setItem('sharedrive.sidebarCollapsed', String(!value))
    return !value
  })

  if (!user) {
    return null // beforeLoad handles redirect
  }

  const needsTOTPSetup = !!user.force_totp_setup && !user.totp_enabled

  return (
    <div className="app-wallpaper flex h-dvh overflow-hidden">
      <ChatPushRegistration />
      {/* Admin assistance banner — fixed at top */}
      <AdminBanner />
      {/* Offline indicator */}
      <OfflineBanner />

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onOpen={() => setSidebarOpen(true)} onClose={() => setSidebarOpen(false)} collapsed={sidebarCollapsed} onToggleCollapsed={toggleSidebar} playerTarget={playerTarget} />

      {/* Main content */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <Header user={user} onMenuToggle={() => setSidebarOpen(v => !v)} playerTargetRef={setPlayerTarget} />
        <main className={cn('min-h-0 flex-1 overflow-y-auto', isRoomsRoute ? 'p-0 sm:p-2 md:p-6' : 'p-3 sm:p-4 md:p-6', activePlaylistId ? 'pt-20 md:pt-6' : '')}>
          <Outlet />
        </main>
        <Footer />
      </div>

      {/* Non-dismissible TOTP setup gate when admin has required it */}
      {needsTOTPSetup && (
        <div className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center">
          <div className="text-center mb-4 absolute top-8 left-0 right-0">
            <p className="text-white text-sm font-medium">
              Your administrator requires you to set up two-factor authentication before continuing.
            </p>
          </div>
          <TOTPSetupDialog
            isEnabled={false}
            onClose={() => {/* non-dismissible */}}
            onChanged={() => { refetch().catch(() => {}) }}
          />
        </div>
      )}
    </div>
  )
}

import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/sessionStore'
import SentimiLogo from '@/components/SentimiLogo'
import ToastContainer from '@/components/admin/Toast'
import {
  MapPin, Image, BookOpen, Heart, Route,
  Users, Wind, Brain, LogOut, LayoutDashboard,
  LayoutGrid, FlaskConical, ScrollText, ShieldCheck, BarChart3,
} from 'lucide-react'
import clsx from 'clsx'

const NAV_ITEMS = [
  { to: '/admin/dashboard',     label: 'Dashboard',          icon: LayoutDashboard },
  { to: '/admin/places',        label: 'Luoghi',             icon: MapPin },
  { to: '/admin/rooms',         label: 'Sale',               icon: LayoutGrid },
  { to: '/admin/works',         label: 'Opere',              icon: Image },
  { to: '/admin/work-details',  label: 'Dettagli opere',     icon: BookOpen },
  { to: '/admin/emotions',      label: 'Emozioni',           icon: Heart },
  { to: '/admin/paths',         label: 'Percorsi',           icon: Route },
  { to: '/admin/sensory-items', label: 'Stimoli sensoriali', icon: Wind },
  { to: '/guide', label: 'Regia guida', icon: Users },
  { to: '/leader', label: 'Visite di gruppo', icon: Users },
  { to: '/admin/users',         label: 'Utenti',             icon: Users },
  { to: '/admin/ai-sources',    label: 'Fonti curatoriali',   icon: Brain },
  { to: '/admin/ai-logs',       label: 'Registro testi',     icon: ScrollText },
  { to: '/admin/prompt-testing',label: 'Prova di scrittura', icon: FlaskConical },
  { to: '/admin/validation',    label: 'Validazione',        icon: ShieldCheck },
  { to: '/admin/analytics',     label: 'Analytics',          icon: BarChart3 },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="sentimi-admin flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-sentimi-mid border-r border-white/5 flex flex-col">
        <div className="p-5 border-b border-white/5">
          <SentimiLogo size="sm" dark />
          <p className="text-sentimi-muted text-xs mt-2 text-center">Pannello Admin</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.filter(({ to }) => user?.roles.includes('admin')
            || !['/admin/users', '/guide', '/leader', '/admin/prompt-testing'].includes(to)).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors',
                isActive
                  ? 'bg-sentimi-accent/15 text-sentimi-accent font-medium'
                  : 'text-sentimi-muted hover:bg-white/5 hover:text-sentimi-light'
              )}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/5">
          <div className="px-3 py-2 text-xs text-sentimi-muted mb-1">
            {user?.name} ({user?.roles[0]})
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-sentimi-muted hover:bg-red-500/10 hover:text-red-400 transition-colors w-full"
          >
            <LogOut size={16} />
            Esci
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      <ToastContainer />
    </div>
  )
}

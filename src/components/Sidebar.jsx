import { NavLink } from 'react-router-dom'
import theme from '../config/theme'

// ── أيقونات SVG مدمجة ────────────────────────────────────────
const Icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
    </svg>
  ),
  enseignants: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
    </svg>
  ),
  eleves: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
    </svg>
  ),
  parents: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
    </svg>
  ),
  finances: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
    </svg>
  ),
  logout: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
    </svg>
  ),
  logo: (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
      <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/>
    </svg>
  ),
}

const links = [
  { to: '/',            icon: Icons.dashboard,   label: 'لوحة التحكم'  },
  { to: '/enseignants', icon: Icons.enseignants, label: 'المعلمون'     },
  { to: '/eleves',      icon: Icons.eleves,      label: 'الطلاب'       },
  { to: '/parents',     icon: Icons.parents,     label: 'أولياء الأمور'},
  { to: '/finances',    icon: Icons.finances,    label: 'المالية'      },
]

export default function Sidebar() {
  const nom = localStorage.getItem('user_nom') || 'المدير'

  return (
    <aside
      className="w-56 text-white flex flex-col min-h-screen"
      style={{
        background: theme.sidebarBg,
        order: 999
      }}
    >
      {/* Logo */}
      <div className="p-5 border-b border-green-700">
        <div className="flex items-center gap-2">
          <div style={{ color: theme.gold }}>
            {Icons.logo}
          </div>
          <span className="font-bold text-lg text-white">المحظرة</span>
        </div>
      </div>

      {/* Avatar */}
      <div className="p-4 border-b border-green-700">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
            style={{ background: theme.gold, color: theme.sidebarBg }}
          >
            {nom.charAt(0)}
          </div>
          <div>
            <p className="text-xs" style={{ color: theme.sidebarText }}>المدير</p>
            <p className="text-sm font-semibold text-white">{nom}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
          >
            {({ isActive }) => (
              <div
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm cursor-pointer"
                style={
                  isActive
                    ? { background: theme.sidebarActive,
                        color: theme.sidebarBg,
                        fontWeight: 'bold' }
                    : { color: theme.sidebarText }
                }
              >
                {icon}
                <span>{label}</span>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-green-700">
        <button
          onClick={() => { localStorage.clear(); window.location.href = '/login' }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl w-full text-sm transition-all hover:bg-green-800"
          style={{ color: theme.sidebarText }}
        >
          {Icons.logout}
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  )
}
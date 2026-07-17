import { NavLink, Outlet } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/admin',        label: 'Dashboard',  icon: '📊', end: true },
  { to: '/admin/users',  label: 'Users',      icon: '👥' },
  { to: '/admin/plans',  label: 'Plans',      icon: '⭐' },
  { to: '/admin/feedback', label: 'Feedback', icon: '💬' },
]

export default function AdminLayout() {
  return (
    <div style={s.wrap}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        <div style={s.sideTop}>
          <div style={s.adminBadge}>🛡️ Admin Panel</div>
        </div>
        <nav style={s.nav}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={({ isActive }) => ({
                ...s.navLink,
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.65)',
                borderLeft: isActive ? '3px solid #c4b5fd' : '3px solid transparent',
              })}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div style={s.sideBottom}>
          <NavLink to="/home" style={s.backLink}>
            ← Back to App
          </NavLink>
        </div>
      </aside>

      {/* Main content */}
      <main style={s.main}>
        <Outlet />
      </main>
    </div>
  )
}

const s = {
  wrap:       { display: 'flex', minHeight: 'calc(100vh - 64px)', background: '#f8fafc' },
  sidebar:    { width: 220, background: 'linear-gradient(180deg,#1e1b4b 0%,#312e81 100%)', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  sideTop:    { padding: '24px 20px 8px' },
  adminBadge: { background: 'rgba(255,255,255,0.1)', color: '#c4b5fd', fontSize: 12, fontWeight: 800, padding: '6px 12px', borderRadius: 10, display: 'inline-block', letterSpacing: 0.5 },
  nav:        { flex: 1, padding: '16px 10px', display: 'flex', flexDirection: 'column', gap: 4 },
  navLink:    { display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px', borderRadius: 10, textDecoration: 'none', fontSize: 14, fontWeight: 600, transition: 'all 0.2s' },
  sideBottom: { padding: '16px 20px 24px' },
  backLink:   { color: 'rgba(255,255,255,0.45)', fontSize: 13, textDecoration: 'none', fontWeight: 500 },
  main:       { flex: 1, padding: '32px 32px', overflow: 'auto' },
}

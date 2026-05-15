import { Outlet, useNavigate, useLocation } from 'react-router-dom'

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/auth')
  }

  const navItems = [
    { label: 'Dashboard', path: '/', icon: '▦' },
    { label: 'Applications', path: '/applications', icon: '≡' },
    { label: 'AI Cover Letter', path: '/ai', icon: '✦' },
  ]

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">JobTrackr</div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div style={{ fontSize: '13px', color: 'var(--text3)', padding: '0 12px 10px' }}>
            {user.name || 'User'}
          </div>
          <button className="nav-item" onClick={logout}>
            <span>→</span> Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuthStore } from '../store/index.js'
import { subjectsAPI, entriesAPI } from '../api/index.js'
import { format } from 'date-fns'

export default function Layout() {
  const [subjects, setSubjects] = useState([])
  const [revCount, setRevCount] = useState(0)
  const { logout, user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    subjectsAPI.list().then(r => setSubjects(r.data)).catch(() => {})
    entriesAPI.revision().then(r => setRevCount(r.data.length)).catch(() => {})
  }, [])

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      
      {/* Bauhaus Sidebar - Thick borders, solid yellow block */}
      <aside style={{
        width: '280px', minWidth: '280px',
        background: 'var(--yellow)', 
        borderRight: 'var(--border-thick)',
        display: 'flex', flexDirection: 'column', zIndex: 10
      }}>
        
        {/* Constructivist Logo Area */}
        <div style={{ padding: '32px 24px', borderBottom: 'var(--border-thick)', background: 'var(--white)' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <div style={{ width: 24, height: 24, background: 'var(--red)', borderRadius: '50%', border: 'var(--border-thin)' }} />
            <div style={{ width: 24, height: 24, background: 'var(--blue)', clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)', border: 'var(--border-thin)' }} />
            <div style={{ width: 24, height: 24, background: 'var(--yellow)', border: 'var(--border-thin)' }} />
          </div>
          <h1 style={{ fontSize: 32, margin: 0 }}>LearnLog</h1>
          <div style={{ fontWeight: 700, fontSize: 14, textTransform: 'uppercase' }}>
            {format(new Date(), 'dd MMM yyyy')}
          </div>
        </div>

        <nav style={{ flex: 1, overflowY: 'auto', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <NavItem to="/" icon="ti-layout-dashboard" label="Dashboard" end />
          <NavItem to="/revision" icon="ti-refresh-alert" label="Revision" badge={revCount > 0 ? revCount : null} />

          <div style={{ marginTop: '24px', marginBottom: '8px', borderBottom: '2px solid var(--fg)', paddingBottom: '4px', fontWeight: 900, textTransform: 'uppercase', fontSize: 12 }}>
            Subjects
          </div>
          {subjects.map(s => (
            <NavItem key={s.id} to={`/subject/${s.id}`} icon={s.icon || 'ti-folder'} label={s.name} />
          ))}

          <div style={{ marginTop: '24px', marginBottom: '8px', borderBottom: '2px solid var(--fg)', paddingBottom: '4px', fontWeight: 900, textTransform: 'uppercase', fontSize: 12 }}>
            System
          </div>
          <NavItem to="/settings" icon="ti-settings" label="Settings" />
        </nav>

        {/* User Footer */}
        <div style={{ padding: '24px', borderTop: 'var(--border-thick)', background: 'var(--white)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: 40, height: 40, background: 'var(--blue)', border: 'var(--border-thin)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 20 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
          </div>
          <button onClick={() => { logout(); navigate('/login') }} className="btn btn-ghost" style={{ padding: '8px' }}>
            <i className="ti ti-logout" style={{ fontSize: 20 }} />
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <main style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

function NavItem({ to, icon, label, badge, end }) {
  return (
    <NavLink to={to} end={end} style={({ isActive }) => ({
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '12px 16px', border: 'var(--border-thin)',
      background: isActive ? 'var(--fg)' : 'var(--white)',
      color: isActive ? 'var(--white)' : 'var(--fg)',
      fontWeight: 700, textTransform: 'uppercase',
      boxShadow: isActive ? 'none' : 'var(--shadow-sm)',
      transform: isActive ? 'translate(4px, 4px)' : 'none',
      transition: 'all 0.1s ease-out'
    })}>
      <i className={`ti ${icon}`} style={{ fontSize: 20 }} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span style={{ background: 'var(--red)', color: 'var(--white)', padding: '2px 8px', border: '2px solid currentColor', borderRadius: 999 }}>
          {badge}
        </span>
      )}
    </NavLink>
  )
}
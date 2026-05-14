import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuthStore, useThemeStore } from '../store/index.js'
import { subjectsAPI, entriesAPI, authAPI } from '../api/index.js'
import { format } from 'date-fns'

export default function Layout() {
  const [subjects, setSubjects] = useState([])
  const [revCount, setRevCount] = useState(0)
  const { logout, user } = useAuthStore()
  const { theme, toggle } = useThemeStore()
  const navigate = useNavigate()

  useEffect(() => {
    subjectsAPI.list().then(r => setSubjects(r.data)).catch(() => {})
    entriesAPI.revision().then(r => setRevCount(r.data.length)).catch(() => {})
  }, [])

  const handleLogout = () => { logout(); navigate('/login') }

  // Save theme preference to server
  const handleThemeToggle = async () => {
    toggle()
    const next = theme === 'dark' ? 'light' : 'dark'
    try { await authAPI.setTheme(next) } catch {}
  }

  return (
    <div style={{ display:'flex', width:'100vw', height:'100vh', overflow:'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width:'var(--sidebar)', minWidth:'var(--sidebar)',
        background:'var(--bg2)', borderRight:'1px solid var(--border)',
        display:'flex', flexDirection:'column', overflow:'hidden',
        transition:'background var(--transition)',
      }}>
        {/* Logo */}
        <div style={{ padding:'22px 20px 16px', borderBottom:'1px solid var(--border)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{
              width:38, height:38, borderRadius:10,
              background:'linear-gradient(135deg, var(--accent), var(--accent2))',
              display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
            }}>
              <i className="ti ti-book" style={{ fontSize:20, color:'#fff' }} />
            </div>
            <div>
              <div style={{ fontWeight:800, fontSize:17, letterSpacing:'-0.03em' }}>LearnLog</div>
              <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)' }}>
                {format(new Date(),'EEE, MMM d')}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, overflowY:'auto', padding:'12px 10px' }}>
          <NavItem to="/"         icon="ti-layout-dashboard" label="Dashboard" end />
          <NavItem to="/revision" icon="ti-refresh-alert"    label="Revision"
            badge={revCount > 0 ? revCount : null} badgeColor="var(--amber)" />

          <div style={{ margin:'18px 10px 8px', fontSize:10, fontWeight:700,
            color:'var(--text3)', letterSpacing:'0.1em', textTransform:'uppercase' }}>
            Subjects
          </div>

          {subjects.map(s => (
            <NavItem key={s.id} to={`/subject/${s.id}`}
              icon={s.icon||'ti-folder'} label={s.name} color={s.color} />
          ))}

          <div style={{ margin:'18px 10px 8px', fontSize:10, fontWeight:700,
            color:'var(--text3)', letterSpacing:'0.1em', textTransform:'uppercase' }}>
            Account
          </div>
          <NavItem to="/settings" icon="ti-settings" label="Settings" />
        </nav>

        {/* Footer — user + theme toggle */}
        <div style={{
          padding:'14px 14px', borderTop:'1px solid var(--border)',
          display:'flex', alignItems:'center', gap:10,
        }}>
          <div style={{
            width:32, height:32, borderRadius:8,
            background:'var(--accentbg)', display:'flex', alignItems:'center', justifyContent:'center',
            flexShrink:0, fontSize:13, fontWeight:700, color:'var(--accent2)',
          }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {user?.name}
            </div>
          </div>
          <button onClick={handleThemeToggle} className="btn btn-icon-sm btn-ghost"
            title={`Switch to ${theme==='dark'?'light':'dark'} mode`}>
            <i className={`ti ${theme==='dark'?'ti-sun':'ti-moon'}`} style={{ fontSize:16 }} />
          </button>
          <button onClick={handleLogout} className="btn btn-icon-sm btn-ghost"
            title="Logout" style={{ color:'var(--text3)' }}>
            <i className="ti ti-logout" style={{ fontSize:16 }} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{
        flex:1, overflow:'auto', background:'var(--bg)',
        display:'flex', flexDirection:'column',
        transition:'background var(--transition)',
      }}>
        <Outlet />
      </main>
    </div>
  )
}

function NavItem({ to, icon, label, badge, badgeColor, color, end }) {
  return (
    <NavLink to={to} end={end} style={({ isActive }) => ({
      display:'flex', alignItems:'center', gap:10,
      padding:'10px 12px', borderRadius:'var(--r-sm)',
      fontSize:14, fontWeight: isActive ? 600 : 400,
      color: isActive ? 'var(--text)' : 'var(--text2)',
      background: isActive ? 'var(--bg4)' : 'transparent',
      marginBottom:3, transition:'all 0.12s', textDecoration:'none',
    })}>
      {({ isActive }) => (<>
        <i className={`ti ${icon}`} style={{
          fontSize:18,
          color: color || (isActive ? 'var(--accent2)' : 'var(--text3)'),
          flexShrink:0,
        }} />
        <span style={{ flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {label}
        </span>
        {badge != null && (
          <span style={{
            background: badgeColor ? badgeColor+'22' : 'var(--bg5)',
            color: badgeColor || 'var(--text2)',
            fontSize:11, fontFamily:'var(--mono)',
            padding:'1px 7px', borderRadius:20, fontWeight:700,
          }}>{badge}</span>
        )}
      </>)}
    </NavLink>
  )
}

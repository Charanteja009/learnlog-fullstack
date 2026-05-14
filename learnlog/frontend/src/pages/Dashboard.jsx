import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { subjectsAPI, entriesAPI } from '../api/index.js'
import { useAuthStore } from '../store/index.js'
import { PageLoader, PageError } from '../components/UI.jsx'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [stats, setStats] = useState(null)
  const [subjects, setSubjects] = useState([])
  const [recent, setRecent] = useState([])
  const [revItems, setRevItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true); setError(null)
      try {
        const [statsRes, subjRes, recentRes, revRes] = await Promise.all([
          entriesAPI.dashboardStats(), subjectsAPI.stats(), entriesAPI.list({}), entriesAPI.revision(),
        ])
        setStats(statsRes.data); setSubjects(subjRes.data)
        setRecent(recentRes.data.slice(0, 5)); setRevItems(revRes.data)
      } catch (e) { setError(e.response?.data?.error || 'Failed to load') } 
      finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return <PageLoader />
  if (error) return <PageError message={error} />

  return (
    <div className="fade-in">
      <header style={{ marginBottom: '48px', borderBottom: 'var(--border-thick)', paddingBottom: '24px' }}>
        <h1 style={{ fontSize: '4rem', textTransform: 'uppercase', lineHeight: 0.9 }}>
          Hello,<br/>{user?.name?.split(' ')[0]}
        </h1>
      </header>

      {/* Revision Banner - Solid Red Block */}
      {revItems.length > 0 && (
        <div className="card decor-triangle" style={{ background: 'var(--red)', color: 'var(--white)', marginBottom: '48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '2rem', color: 'var(--white)' }}>Revision Required</h2>
            <p style={{ fontWeight: 700, fontSize: '1.2rem' }}>{revItems.length} entries need review.</p>
          </div>
          <button className="btn btn-yellow" onClick={() => navigate('/revision')}>
            Start Review <i className="ti ti-arrow-right" />
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="sec-label">Learning Statistics</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '48px' }}>
        {[
          { label: 'Total Entries', value: stats?.total || 0, bg: 'var(--white)', decor: 'decor-circle' },
          { label: 'Mastered', value: stats?.solved || 0, bg: 'var(--blue)', decor: 'decor-triangle', color: 'var(--white)' },
          { label: 'To Revise', value: stats?.revision || 0, bg: 'var(--yellow)', decor: '' },
        ].map(s => (
          <div key={s.label} className={`card ${s.decor}`} style={{ background: s.bg, color: s.color || 'var(--fg)' }}>
            <div style={{ fontSize: '4rem', fontWeight: 900, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', marginTop: '8px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px' }}>
        {/* Subjects Column */}
        <div>
          <div className="sec-label">Active Modules</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {subjects.map(s => (
              <div key={s.id} className="card card-hoverable" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px' }} onClick={() => navigate(`/subject/${s.id}`)}>
                <div style={{ width: 48, height: 48, background: 'var(--fg)', color: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'var(--border-thin)' }}>
                  <i className={`ti ${s.icon}`} style={{ fontSize: 24 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{s.name}</h3>
                  <div style={{ fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase' }}>{s.total} Items · {s.solved} Solved</div>
                </div>
                <i className="ti ti-arrow-up-right" style={{ fontSize: 24, fontWeight: 900 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Entries Column */}
        <div>
          <div className="sec-label">Recent Additions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {recent.map(e => (
              <div key={e.id} className="card card-hoverable decor-circle" style={{ cursor: 'pointer', padding: '16px' }} onClick={() => e.subtopic_id && navigate(`/subject/${e.subject_id}/subtopic/${e.subtopic_id}/entry/${e.id}`)}>
                <div style={{ fontWeight: 900, fontSize: '1.1rem', marginBottom: '8px' }}>{e.title}</div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span className={`badge badge-${e.difficulty.toLowerCase()}`}>{e.difficulty}</span>
                  <span className="badge" style={{ background: 'var(--white)' }}>{e.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
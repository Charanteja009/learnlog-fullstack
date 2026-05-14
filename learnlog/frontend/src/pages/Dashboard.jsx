import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { subjectsAPI, entriesAPI } from '../api/index.js'
import { useAuthStore } from '../store/index.js'
import { PageLoader, PageError } from '../components/UI.jsx'
import { format } from 'date-fns'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [stats,    setStats]    = useState(null)
  const [subjects, setSubjects] = useState([])
  const [recent,   setRecent]   = useState([])
  const [revItems, setRevItems] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    async function load() {
      setLoading(true); setError(null)
      try {
        const [statsRes, subjRes, recentRes, revRes] = await Promise.all([
          entriesAPI.dashboardStats(),
          subjectsAPI.stats(),
          entriesAPI.list({}),
          entriesAPI.revision(),
        ])
        setStats(statsRes.data)
        setSubjects(subjRes.data)
        setRecent(recentRes.data.slice(0, 6))
        setRevItems(revRes.data)
      } catch (e) {
        setError(e.response?.data?.error || 'Failed to load dashboard')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <PageLoader />
  if (error)   return <PageError message={error} />

  return (
    <div style={{ flex:1, padding:'36px 44px', overflow:'auto' }} className="fade-in">
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:30, fontWeight:800, letterSpacing:'-0.03em', marginBottom:4 }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color:'var(--text2)', fontSize:15 }}>
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>

      {/* Revision banner */}
      {revItems.length > 0 && (
        <div onClick={() => navigate('/revision')} style={{
          background:'linear-gradient(135deg, var(--amberbg), rgba(245,197,66,0.04))',
          border:'1px solid var(--amberbd)', borderRadius:'var(--r)',
          padding:'15px 20px', display:'flex', alignItems:'center', gap:14,
          marginBottom:20, cursor:'pointer',
        }}>
          <i className="ti ti-refresh-alert" style={{ fontSize:22, color:'var(--amber)' }} />
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:600, color:'var(--amber)', fontSize:15 }}>
              {revItems.length} {revItems.length===1?'entry':'entries'} marked for revision
            </div>
            <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>
              Review them to solidify your understanding
            </div>
          </div>
          <span style={{ color:'var(--amber)', fontSize:13, fontWeight:500 }}>Open →</span>
        </div>
      )}

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:32 }}>
        {[
          { icon:'ti-file-text',     label:'Total Entries',  value: stats?.total    || 0, color:'var(--text)'    },
          { icon:'ti-circle-check',  label:'Solved',         value: stats?.solved   || 0, color:'var(--green)'   },
          { icon:'ti-refresh-alert', label:'Need Revision',  value: stats?.revision || 0, color:'var(--amber)'   },
          { icon:'ti-books',         label:'Subjects',       value: subjects.length,       color:'var(--accent2)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding:'20px 22px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
              <span style={{ fontSize:11, color:'var(--text3)', fontWeight:700,
                textTransform:'uppercase', letterSpacing:'0.07em' }}>{s.label}</span>
              <i className={`ti ${s.icon}`} style={{ color:s.color, fontSize:20 }} />
            </div>
            <div style={{ fontSize:34, fontWeight:800, color:s.color,
              fontFamily:'var(--mono)', lineHeight:1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
        {/* Subjects */}
        <div>
          <div className="sec-label"><i className="ti ti-books" />Subjects</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {subjects.length === 0
              ? <p style={{ color:'var(--text3)', fontSize:14 }}>No subjects yet. Go to Settings to add one.</p>
              : subjects.map(s => (
                <div key={s.id} className="card" style={{ cursor:'pointer', padding:'15px 18px' }}
                  onClick={() => navigate(`/subject/${s.id}`)}>
                  <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{ width:42, height:42, borderRadius:11, background:s.color+'20',
                      display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <i className={`ti ${s.icon}`} style={{ color:s.color, fontSize:21 }} />
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:15 }}>{s.name}</div>
                      <div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>
                        {s.total} entries · {s.subtopics} subtopics · {s.solved} solved
                      </div>
                    </div>
                    {s.total > 0 && (
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <div style={{ fontSize:13, fontWeight:700, color:s.color, fontFamily:'var(--mono)' }}>
                          {Math.round(s.solved/s.total*100)}%
                        </div>
                        <div style={{ width:56, height:4, background:'var(--bg4)', borderRadius:2, marginTop:4 }}>
                          <div style={{ height:'100%', width:`${Math.round(s.solved/s.total*100)}%`,
                            background:s.color, borderRadius:2 }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Recent entries */}
        <div>
          <div className="sec-label"><i className="ti ti-history" />Recently Added</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {recent.length === 0
              ? <p style={{ color:'var(--text3)', fontSize:14 }}>
                  No entries yet. Open a subject → subtopic and add your first entry!
                </p>
              : recent.map(e => (
                <div key={e.id} className="card" style={{ cursor:'pointer', padding:'13px 16px' }}
                  onClick={() => e.subtopic_id &&
                    navigate(`/subject/${e.subject_id}/subtopic/${e.subtopic_id}/entry/${e.id}`)}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
                    <span style={{ fontWeight:600, fontSize:14, flex:1,
                      overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {e.title}
                    </span>
                    <span className={`badge badge-${e.difficulty}`}>{e.difficulty}</span>
                    {e.needs_revision && (
                      <i className="ti ti-refresh-alert" style={{ color:'var(--amber)', fontSize:14 }} />
                    )}
                  </div>
                  <div style={{ fontSize:12, color:'var(--text3)', display:'flex', gap:10, alignItems:'center' }}>
                    {e.subject_name && (
                      <span style={{ color:e.subject_color, display:'flex', alignItems:'center', gap:3 }}>
                        <i className={`ti ${e.subject_icon}`} style={{ fontSize:12 }} />
                        {e.subject_name}
                      </span>
                    )}
                    {e.subtopic_name && <><span>·</span><span>{e.subtopic_name}</span></>}
                    <span style={{ marginLeft:'auto' }}>{format(new Date(e.created_at),'MMM d')}</span>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  )
}

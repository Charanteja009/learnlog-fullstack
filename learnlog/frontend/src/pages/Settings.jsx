import { useState, useEffect } from 'react'
import { subjectsAPI } from '../api/index.js'
import { useAuthStore, useThemeStore } from '../store/index.js'
import { PageLoader, PageError } from '../components/UI.jsx'
import SubjectFormModal from '../components/SubjectFormModal.jsx'

export default function Settings() {
  const { user } = useAuthStore()
  const { theme, toggle } = useThemeStore()
  const [subjects, setSubjects] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editSub,  setEditSub]  = useState(null)

  async function load() {
    setLoading(true)
    try {
      const res = await subjectsAPI.stats()
      setSubjects(res.data)
    } catch(e) { setError(e.response?.data?.error || 'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const handleDelete = async (s) => {
    if (!confirm(`Delete "${s.name}" and ALL its subtopics and entries? This cannot be undone.`)) return
    await subjectsAPI.delete(s.id)
    setSubjects(p => p.filter(x => x.id !== s.id))
  }

  if (loading) return <PageLoader />
  if (error)   return <PageError message={error} onRetry={load} />

  return (
    <div style={{ flex:1, padding:'36px 44px', overflow:'auto', maxWidth:800 }} className="fade-in">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32 }}>
        <h1 style={{ fontSize:30, fontWeight:800, letterSpacing:'-0.03em' }}>Settings</h1>
        <button className="btn btn-primary" onClick={() => { setEditSub(null); setShowForm(true) }}>
          <i className="ti ti-plus" />New Subject
        </button>
      </div>

      {/* Account */}
      <SectionLabel>Account</SectionLabel>
      <div className="card" style={{ padding:'18px 22px', marginBottom:28 }}>
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:46, height:46, borderRadius:12,
            background:'var(--accentbg)', display:'flex', alignItems:'center',
            justifyContent:'center', fontSize:18, fontWeight:700, color:'var(--accent2)' }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, fontSize:16 }}>{user?.name}</div>
            <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <SectionLabel>Appearance</SectionLabel>
      <div className="card" style={{ padding:'18px 22px', marginBottom:28,
        display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ fontWeight:600, fontSize:15 }}>Theme</div>
          <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>
            Currently using <strong>{theme}</strong> mode
          </div>
        </div>
        <button onClick={toggle} className="btn btn-sm" style={{
          background: theme==='dark' ? 'var(--amberbg)' : 'var(--accentbg)',
          borderColor: theme==='dark' ? 'var(--amberbd)' : 'var(--accentbd)',
          color: theme==='dark' ? 'var(--amber)' : 'var(--accent2)',
        }}>
          <i className={`ti ${theme==='dark' ? 'ti-sun' : 'ti-moon'}`} />
          Switch to {theme==='dark' ? 'Light' : 'Dark'} mode
        </button>
      </div>

      {/* Subjects */}
      <SectionLabel>Subjects</SectionLabel>
      <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:32 }}>
        {subjects.length === 0
          ? <p style={{ color:'var(--text3)', fontSize:14 }}>No subjects yet.</p>
          : subjects.map(s => (
            <div key={s.id} className="card" style={{ display:'flex', alignItems:'center', gap:14, padding:'15px 20px' }}>
              <div style={{ width:42, height:42, borderRadius:11, background:s.color+'20',
                display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <i className={`ti ${s.icon}`} style={{ color:s.color, fontSize:21 }} />
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600, fontSize:15 }}>{s.name}</div>
                <div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>
                  {s.total||0} entries · {s.subtopics||0} subtopics · {s.solved||0} solved
                </div>
              </div>
              <button className="btn btn-sm btn-ghost"
                onClick={() => { setEditSub(s); setShowForm(true) }}>
                <i className="ti ti-edit" />Edit
              </button>
              <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s)}>
                <i className="ti ti-trash" />Delete
              </button>
            </div>
          ))
        }
      </div>

      {/* Info */}
      <div style={{ padding:'14px 18px', background:'var(--bg2)',
        border:'1px solid var(--border)', borderRadius:'var(--r)',
        fontSize:13, color:'var(--text3)', display:'flex', gap:10, alignItems:'center' }}>
        <i className="ti ti-info-circle" style={{ fontSize:17, flexShrink:0 }} />
        All data is stored in your Neon PostgreSQL database.
        {subjects.length > 0 && ` You have ${subjects.reduce((a,s)=>a+(s.total||0),0)} entries across ${subjects.length} subjects.`}
      </div>

      {showForm && (
        <SubjectFormModal subject={editSub}
          onClose={() => { setShowForm(false); setEditSub(null) }}
          onSaved={(saved) => {
            if (editSub) setSubjects(p => p.map(x => x.id===saved.id ? { ...x, ...saved } : x))
            else setSubjects(p => [...p, { ...saved, total:0, solved:0, revision:0, subtopics:0 }])
            setShowForm(false); setEditSub(null)
          }} />
      )}
    </div>
  )
}

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize:11, fontWeight:700, letterSpacing:'0.1em',
      textTransform:'uppercase', color:'var(--text3)', marginBottom:12 }}>
      {children}
    </div>
  )
}

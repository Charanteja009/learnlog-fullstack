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
    <div className="fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <header className="page-header">
        <h1 style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em', margin: 0 }}>Settings</h1>
        <button className="btn btn-primary" onClick={() => { setEditSub(null); setShowForm(true) }}>
          <i className="ti ti-plus" /> New Subject
        </button>
      </header>

      {/* Account */}
      <SectionLabel>Account</SectionLabel>
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <div style={{ 
          width: 56, height: 56, borderRadius: 'var(--r-sm)',
          background: 'var(--text)', color: 'var(--bg)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          fontSize: 24, fontWeight: 600 
        }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 18, color: 'var(--text)' }}>{user?.name}</div>
          <div style={{ fontSize: 14, color: 'var(--text2)' }}>{user?.email}</div>
        </div>
      </div>

      {/* Appearance */}
      <SectionLabel>Appearance</SectionLabel>
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text)' }}>Theme</div>
          <div style={{ fontSize: 14, color: 'var(--text2)' }}>
            Currently using <strong>{theme}</strong> mode
          </div>
        </div>
        <button onClick={toggle} className="btn" style={{ background: 'var(--bg3)', borderColor: 'var(--border)' }}>
          <i className={`ti ${theme === 'dark' ? 'ti-sun' : 'ti-moon'}`} />
          Switch to {theme === 'dark' ? 'Light' : 'Dark'} mode
        </button>
      </div>

      {/* Subjects */}
      <SectionLabel>Manage Subjects</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
        {subjects.length === 0
          ? <p style={{ color: 'var(--text3)', fontSize: 14 }}>No subjects yet.</p>
          : subjects.map(s => (
            <div key={s.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px' }}>
              <div style={{ 
                width: 40, height: 40, borderRadius: 'var(--r-sm)', background: `color-mix(in srgb, ${s.color} 15%, transparent)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
              }}>
                <i className={`ti ${s.icon}`} style={{ color: s.color, fontSize: 20 }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text)' }}>{s.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>
                  {s.total || 0} entries · {s.subtopics || 0} subtopics · {s.solved || 0} solved
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setEditSub(s); setShowForm(true) }}>
                  <i className="ti ti-edit" /> Edit
                </button>
                <button className="btn btn-ghost btn-danger btn-sm" onClick={() => handleDelete(s)}>
                  <i className="ti ti-trash" /> Delete
                </button>
              </div>
            </div>
          ))
        }
      </div>

      {/* Info footer */}
      <div style={{ padding: '16px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', fontSize: 13, color: 'var(--text3)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <i className="ti ti-info-circle" style={{ fontSize: 18, marginTop: '2px', color: 'var(--text2)' }} />
        <div style={{ lineHeight: 1.6 }}>
          All data is securely stored in your Neon PostgreSQL database.
          {subjects.length > 0 && ` You currently have ${subjects.reduce((a, s) => a + (s.total || 0), 0)} entries distributed across ${subjects.length} subjects.`}
        </div>
      </div>

      {showForm && (
        <SubjectFormModal subject={editSub}
          onClose={() => { setShowForm(false); setEditSub(null) }}
          onSaved={(saved) => {
            if (editSub) setSubjects(p => p.map(x => x.id === saved.id ? { ...x, ...saved } : x))
            else setSubjects(p => [...p, { ...saved, total: 0, solved: 0, revision: 0, subtopics: 0 }])
            setShowForm(false); setEditSub(null)
          }} />
      )}
    </div>
  )
}

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text2)', marginBottom: '16px' }}>
      {children}
    </div>
  )
}
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { entriesAPI } from '../api/index.js'
import { PageLoader, PageError, EmptyState } from '../components/UI.jsx'
import { format } from 'date-fns'

export default function RevisionPage() {
  const navigate = useNavigate()
  const [entries,  setEntries]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  async function load() {
    setLoading(true); setError(null)
    try {
      const res = await entriesAPI.revision()
      setEntries(res.data)
    } catch(e) { setError(e.response?.data?.error || 'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const handleRemove = async (id) => {
    await entriesAPI.toggleRevision(id)
    setEntries(p => p.filter(e => e.id !== id))
  }

  const handleDone = async (id) => {
    await entriesAPI.markReviewed(id)
    setEntries(p => p.filter(e => e.id !== id))
  }

  if (loading) return <PageLoader />
  if (error)   return <PageError message={error} onRetry={load} />

  // Group by subject
  const grouped = {}
  entries.forEach(e => {
    const key = e.subject_id
    if (!grouped[key]) grouped[key] = { name: e.subject_name, color: e.subject_color, icon: e.subject_icon, items: [] }
    grouped[key].items.push(e)
  })

  return (
    <div className="fade-in">
      <header style={{ marginBottom: '48px' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: '16px', lineHeight: 1 }}>REVISION QUEUE</h1>
        {entries.length > 0 && (
          <div className="card decor-triangle" style={{ background: 'var(--red)', color: 'var(--white)', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <i className="ti ti-alert-triangle" style={{ fontSize: 32 }} />
            <span style={{ fontWeight: 900, fontSize: '1.2rem', textTransform: 'uppercase' }}>
              {entries.length} items require your attention
            </span>
          </div>
        )}
      </header>

      {entries.length === 0 ? (
        <EmptyState icon="ti-check" title="ALL CAUGHT UP" subtitle="Mark entries with the revision button while browsing." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
          {Object.entries(grouped).map(([subjectId, group]) => (
            <div key={subjectId}>
              {/* Thick Subject Header Band */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '4px solid var(--fg)', paddingBottom: '16px', marginBottom: '24px' }}>
                <div style={{ width: 40, height: 40, background: group.color, border: 'var(--border-thin)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className={`ti ${group.icon}`} style={{ color: 'var(--white)', fontSize: 24 }} />
                </div>
                <span style={{ fontWeight: 900, fontSize: '2rem', textTransform: 'uppercase' }}>{group.name}</span>
                <span className="badge" style={{ background: 'var(--fg)', color: 'var(--white)' }}>{group.items.length} ITEMS</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {group.items.map((e, index) => {
                  const tags = Array.isArray(e.tags) ? e.tags : JSON.parse(e.tags || '[]')
                  const decor = index % 2 === 0 ? 'decor-circle' : 'decor-triangle'
                  
                  return (
                    <div key={e.id} className={`card card-hoverable ${decor}`} style={{ display: 'flex', alignItems: 'stretch', gap: '24px', padding: 0 }}>
                      {/* Left Accent Bar */}
                      <div style={{ width: 16, background: group.color, borderRight: 'var(--border-thin)' }} />
                      
                      <div style={{ flex: 1, minWidth: 0, cursor: 'pointer', padding: '24px 0' }} onClick={() => e.subtopic_id && navigate(`/subject/${e.subject_id}/subtopic/${e.subtopic_id}/entry/${e.id}`)}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '12px' }}>
                          <span style={{ fontWeight: 900, fontSize: '1.5rem', textTransform: 'uppercase' }}>{e.title}</span>
                          <span className={`badge badge-${e.difficulty.toLowerCase()}`}>{e.difficulty}</span>
                          <span className="badge" style={{ background: 'var(--white)' }}>{e.type}</span>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '16px', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', alignItems: 'center' }}>
                          {e.subtopic_name && <span><i className="ti ti-folder" style={{marginRight: 4}}/>{e.subtopic_name}</span>}
                          {e.source && <span style={{ fontFamily: 'var(--mono)' }}><i className="ti ti-link" style={{marginRight: 4}}/>{e.source}</span>}
                          <span>ADDED: {format(new Date(e.created_at), 'MMM d')}</span>
                        </div>

                        {e.hint && (
                          <div style={{ marginTop: '16px', fontSize: 15, fontWeight: 500, background: 'var(--yellow)', border: 'var(--border-thin)', padding: '12px 16px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            <i className="ti ti-bulb" style={{ marginRight: '8px' }} />
                            {e.hint}
                          </div>
                        )}
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0, padding: '24px' }}>
                        <button className="btn" style={{ background: 'var(--blue)', color: 'var(--white)' }} onClick={() => handleDone(e.id)}>
                          <i className="ti ti-check" /> MASTERED
                        </button>
                        <button className="btn" style={{ background: 'var(--white)' }} onClick={() => handleRemove(e.id)}>
                          <i className="ti ti-x" /> REMOVE
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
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
    <div style={{ flex:1, padding:'36px 44px', overflow:'auto' }} className="fade-in">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32 }}>
        <div>
          <h1 style={{ fontSize:30, fontWeight:800, letterSpacing:'-0.03em', marginBottom:4 }}>
            Revision List
          </h1>
          <p style={{ color:'var(--text2)', fontSize:15 }}>
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} marked for revision
          </p>
        </div>
        {entries.length > 0 && (
          <div style={{ display:'flex', alignItems:'center', gap:10,
            background:'var(--amberbg)', border:'1px solid var(--amberbd)',
            borderRadius:'var(--r)', padding:'12px 20px' }}>
            <i className="ti ti-refresh-alert" style={{ color:'var(--amber)', fontSize:22 }} />
            <span style={{ color:'var(--amber)', fontWeight:600, fontSize:15 }}>
              Review before your next session
            </span>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyState icon="ti-check"
          title="Nothing to revise!"
          subtitle="Mark entries with the revision button while browsing to add them here." />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:28 }}>
          {Object.entries(grouped).map(([subjectId, group]) => (
            <div key={subjectId}>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14,
                paddingBottom:12, borderBottom:'1px solid var(--border)' }}>
                <div style={{ width:38, height:38, borderRadius:10,
                  background: group.color + '20',
                  display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <i className={`ti ${group.icon}`} style={{ color: group.color, fontSize:19 }} />
                </div>
                <span style={{ fontWeight:700, fontSize:17 }}>{group.name}</span>
                <span style={{ fontSize:13, color:'var(--text3)' }}>{group.items.length} entries</span>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {group.items.map(e => {
                  const tags = Array.isArray(e.tags) ? e.tags : JSON.parse(e.tags || '[]')
                  return (
                    <div key={e.id} className="card" style={{
                      display:'flex', alignItems:'center', gap:14, padding:'16px 20px',
                      borderLeft:`3px solid ${group.color}`,
                    }}>
                      <div style={{ flex:1, minWidth:0, cursor:'pointer' }}
                        onClick={() => e.subtopic_id &&
                          navigate(`/subject/${e.subject_id}/subtopic/${e.subtopic_id}/entry/${e.id}`)}>
                        <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap', marginBottom:6 }}>
                          <span style={{ fontWeight:600, fontSize:15 }}>{e.title}</span>
                          <span className={`badge badge-${e.difficulty}`}>{e.difficulty}</span>
                          <span className={`badge badge-${e.type}`}>{e.type}</span>
                          {tags.map(t => (
                            <span key={t} style={{ fontFamily:'var(--mono)', fontSize:11,
                              color:'var(--accent2)', background:'var(--accentbg)',
                              border:'1px solid var(--accentbd)', borderRadius:20, padding:'1px 8px' }}>
                              #{t}
                            </span>
                          ))}
                        </div>
                        <div style={{ display:'flex', gap:10, fontSize:12, color:'var(--text3)', alignItems:'center' }}>
                          {e.subtopic_name && <span style={{ color:'var(--text2)' }}>{e.subtopic_name}</span>}
                          {e.source && <span style={{ fontFamily:'var(--mono)', color:'var(--accent2)' }}>{e.source}</span>}
                          <span style={{ marginLeft:'auto' }}>
                            Added {format(new Date(e.created_at), 'MMM d')}
                          </span>
                        </div>
                        {e.hint && (
                          <div style={{ marginTop:8, fontSize:13, color:'var(--text2)',
                            background:'var(--bg3)', borderRadius:'var(--r-sm)',
                            padding:'8px 12px', lineHeight:1.6,
                            display:'-webkit-box', WebkitLineClamp:2,
                            WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                            {e.hint}
                          </div>
                        )}
                      </div>
                      <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                        <button className="btn btn-sm btn-green" onClick={() => handleDone(e.id)}>
                          <i className="ti ti-check" />Done
                        </button>
                        <button className="btn btn-sm btn-ghost" onClick={() => handleRemove(e.id)}>
                          <i className="ti ti-x" />Remove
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

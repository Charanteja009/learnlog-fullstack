import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { subjectsAPI, subtopicsAPI, entriesAPI } from '../api/index.js'
import { PageLoader, PageError, EmptyState } from '../components/UI.jsx'
import EntryFormModal from '../components/EntryFormModal.jsx'
import { format } from 'date-fns'

export default function SubtopicPage() {
  const { subjectId, subtopicId } = useParams()
  const navigate = useNavigate()
  const [subject,  setSubject]  = useState(null)
  const [subtopic, setSubtopic] = useState(null)
  const [entries,  setEntries]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [search,   setSearch]   = useState('')
  const [diffF,    setDiffF]    = useState('all')
  const [statF,    setStatF]    = useState('all')
  const [typeF,    setTypeF]    = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editEntry,setEditEntry]= useState(null)

  async function load() {
    setLoading(true); setError(null)
    try {
      const [subjList, stList, entRes] = await Promise.all([
        subjectsAPI.list(),
        subtopicsAPI.list(subjectId),
        entriesAPI.list({ subtopicId }),
      ])
      setSubject(subjList.data.find(x => x.id===subjectId))
      setSubtopic(stList.data.find(x => x.id===subtopicId))
      setEntries(entRes.data)
    } catch(e) { setError(e.response?.data?.error||'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [subtopicId])

  const filtered = useMemo(() => entries.filter(e => {
    if (search && !e.title.toLowerCase().includes(search.toLowerCase())) return false
    if (diffF !== 'all' && e.difficulty !== diffF) return false
    if (statF !== 'all' && e.status !== statF) return false
    if (typeF !== 'all' && e.type !== typeF) return false
    return true
  }), [entries, search, diffF, statF, typeF])

  const handleDelete = async (id) => {
    if (!confirm('Delete this entry?')) return
    await entriesAPI.delete(id)
    setEntries(p => p.filter(e => e.id !== id))
  }

  const handleToggleRevision = async (e) => {
    const res = await entriesAPI.toggleRevision(e.id)
    setEntries(p => p.map(x => x.id===e.id ? { ...x, needs_revision: res.data.needs_revision } : x))
  }

  if (loading) return <PageLoader />
  if (error) return <PageError message={error} onRetry={load} />
  if (!subject || !subtopic) return <PageError message="Not found" />

  const kp = Array.isArray(subtopic.key_points)
    ? subtopic.key_points
    : JSON.parse(subtopic.key_points || '[]')

  return (
    <div className="fade-in">
      {/* Structural Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontWeight: 900, textTransform: 'uppercase' }}>
        <span style={{ cursor: 'pointer', borderBottom: '2px solid var(--fg)' }} onClick={() => navigate(`/subject/${subjectId}`)}>
          {subject.name}
        </span>
        <i className="ti ti-chevron-right" style={{ fontSize: 16 }} />
        <span>{subtopic.name}</span>
      </div>

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: 'var(--border-thick)', paddingBottom: '24px', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '3rem', margin: 0, lineHeight: 1 }}>{subtopic.name}</h1>
          <p style={{ fontWeight: 700, textTransform: 'uppercase', marginTop: '12px' }}>
            {entries.length} entries · {entries.filter(e => e.status === 'solved').length} solved
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditEntry(null); setShowForm(true) }}>
          <i className="ti ti-plus" /> Add Entry
        </button>
      </header>

      {/* Info Block (Only show if there are notes/concepts) */}
      {(kp.length > 0 || subtopic.notes) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '48px' }}>
          {kp.length > 0 && (
            <div className="card" style={{ background: 'var(--blue)', color: 'var(--white)' }}>
              <div className="sec-label" style={{ color: 'var(--white)', borderBottomColor: 'var(--white)' }}>Key Concepts</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {kp.map((p, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                    <div style={{ width: 8, height: 8, background: 'var(--white)', marginTop: '6px' }} />
                    <span style={{ fontSize: 15, fontWeight: 500 }}>{p}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {subtopic.notes && (
            <div className="card" style={{ background: 'var(--yellow)' }}>
              <div className="sec-label" style={{ borderBottomColor: 'var(--fg)' }}>Notes</div>
              <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {subtopic.notes}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Control Panel */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <input type="text" placeholder="SEARCH ENTRIES..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {[
          { val: diffF, set: setDiffF, opts: [['all', 'ALL DIFFICULTIES'], ['easy', 'EASY'], ['medium', 'MEDIUM'], ['hard', 'HARD']] },
          { val: statF, set: setStatF, opts: [['all', 'ALL STATUSES'], ['solved', 'SOLVED'], ['revisit', 'REVISIT'], ['stuck', 'STUCK']] },
          { val: typeF, set: setTypeF, opts: [['all', 'ALL TYPES'], ['question', 'QUESTION'], ['concept', 'CONCEPT'], ['theory', 'THEORY']] },
        ].map((f, i) => (
          <select key={i} value={f.val} onChange={e => f.set(e.target.value)} style={{ width: 'auto', minWidth: '160px', cursor: 'pointer' }}>
            {f.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
      </div>

      <div className="sec-label">
        Showing {filtered.length} of {entries.length} items
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="ti-file-off" title="No entries found" action={<button className="btn btn-primary" onClick={() => { setEditEntry(null); setShowForm(true) }}>Add first entry</button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filtered.map(e => (
            <EntryRow key={e.id} entry={e} subjectColor={subject.color}
              onOpen={() => navigate(`/subject/${subjectId}/subtopic/${subtopicId}/entry/${e.id}`)}
              onEdit={() => { setEditEntry(e); setShowForm(true) }}
              onDelete={() => handleDelete(e.id)}
              onToggleRevise={() => handleToggleRevision(e)}
            />
          ))}
        </div>
      )}

      {showForm && (
        <EntryFormModal subjectId={subjectId} subtopicId={subtopicId} entry={editEntry}
          onClose={() => { setShowForm(false); setEditEntry(null) }}
          onSaved={(saved) => {
            if (editEntry) setEntries(p => p.map(x => x.id === saved.id ? saved : x))
            else setEntries(p => [saved, ...p])
            setShowForm(false); setEditEntry(null)
          }} />
      )}
    </div>
  )
}

function EntryRow({ entry, subjectColor, onOpen, onEdit, onDelete, onToggleRevise }) {
  const tags = Array.isArray(entry.tags) ? entry.tags : JSON.parse(entry.tags || '[]')
  
  return (
    <div className="card card-hoverable" style={{ display: 'flex', alignItems: 'center', gap: '24px', padding: '24px', cursor: 'pointer' }}>
      {/* Color indicator block */}
      <div style={{ width: 16, height: '100%', position: 'absolute', left: 0, top: 0, background: subjectColor, borderRight: 'var(--border-thin)' }} />
      
      <div style={{ flex: 1, minWidth: 0, paddingLeft: '8px' }} onClick={onOpen}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span style={{ fontWeight: 900, fontSize: '1.25rem', textTransform: 'uppercase' }}>{entry.title}</span>
          <span className={`badge badge-${entry.difficulty.toLowerCase()}`}>{entry.difficulty}</span>
          <span className={`badge badge-${entry.status.toLowerCase()}`}>{entry.status}</span>
          <span className="badge" style={{ background: 'var(--white)' }}>{entry.type}</span>
          {entry.needs_revision && (
            <span className="badge badge-revisit" style={{ gap: '4px' }}>
              <i className="ti ti-refresh-alert" /> REVISION
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: '16px', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', alignItems: 'center', flexWrap: 'wrap' }}>
          {entry.source && <span><i className="ti ti-link" style={{marginRight: 4}}/>{entry.source}</span>}
          {entry.time_complexity && <span style={{ fontFamily: 'var(--mono)' }}><i className="ti ti-clock" style={{marginRight: 4}}/>{entry.time_complexity}</span>}
          {entry.code && <span><i className="ti ti-code" /> Code Attached</span>}
          
          <div style={{ display: 'flex', gap: '8px' }}>
            {tags.slice(0, 3).map(t => (
              <span key={t} style={{ border: '2px solid var(--fg)', padding: '2px 8px', fontFamily: 'var(--mono)' }}>#{t}</span>
            ))}
          </div>
          
          <span style={{ marginLeft: 'auto' }}>{format(new Date(entry.created_at), 'MMM d, yyyy')}</span>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
        <button 
          className="btn btn-sm"
          style={entry.needs_revision ? { background: 'var(--yellow)' } : { background: 'var(--white)' }}
          onClick={e => { e.stopPropagation(); onToggleRevise() }} 
          title="Toggle revision"
        >
          <i className="ti ti-refresh-alert" style={{ fontSize: 20 }} />
        </button>
        <button className="btn btn-sm" style={{ background: 'var(--white)' }} onClick={e => { e.stopPropagation(); onEdit() }}>
          <i className="ti ti-edit" style={{ fontSize: 20 }} />
        </button>
        <button className="btn btn-sm" style={{ background: 'var(--red)', color: 'var(--white)' }} onClick={e => { e.stopPropagation(); onDelete() }}>
          <i className="ti ti-trash" style={{ fontSize: 20 }} />
        </button>
      </div>
    </div>
  )
}
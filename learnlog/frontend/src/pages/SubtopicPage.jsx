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
    <div style={{ flex:1, padding:'36px 44px', overflow:'auto' }} className="fade-in">
      {/* Breadcrumb */}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:22, fontSize:13, color:'var(--text3)' }}>
        <span style={{ cursor:'pointer', color:'var(--text2)' }} onClick={() => navigate(`/subject/${subjectId}`)}>
          {subject.name}
        </span>
        <i className="ti ti-chevron-right" style={{ fontSize:13 }} />
        <span style={{ color:'var(--text)' }}>{subtopic.name}</span>
      </div>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:24 }}>
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
            <i className="ti ti-tag" style={{ color:subject.color, fontSize:22 }} />
            <h1 style={{ fontSize:27, fontWeight:800, letterSpacing:'-0.025em' }}>{subtopic.name}</h1>
          </div>
          <p style={{ fontSize:14, color:'var(--text2)' }}>
            {entries.length} entries · {entries.filter(e=>e.status==='solved').length} solved
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditEntry(null); setShowForm(true) }}>
          <i className="ti ti-plus" />Add Entry
        </button>
      </div>

      {/* Key concepts */}
      {kp.length > 0 && (
        <div style={{ background:'var(--accentbg)', border:'1px solid var(--accentbd)',
          borderRadius:'var(--r)', padding:'16px 20px', marginBottom:22 }}>
          <div style={{ fontSize:11, fontWeight:700, color:'var(--accent2)',
            textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:10 }}>
            Topic Key Concepts
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(250px,1fr))', gap:6 }}>
            {kp.map((p,i) => (
              <div key={i} style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
                <span style={{ color:'var(--accent2)', fontWeight:700, marginTop:1 }}>›</span>
                <span style={{ fontSize:13, color:'var(--text)', lineHeight:1.6 }}>{p}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {subtopic.notes && (
        <div style={{ background:'var(--bg3)', border:'1px solid var(--border)',
          borderRadius:'var(--r)', padding:'14px 18px', marginBottom:22,
          fontSize:14, color:'var(--text2)', lineHeight:1.75, whiteSpace:'pre-wrap' }}>
          {subtopic.notes}
        </div>
      )}

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <i className="ti ti-search" style={{ position:'absolute', left:12, top:'50%',
            transform:'translateY(-50%)', color:'var(--text3)', fontSize:16, pointerEvents:'none' }} />
          <input type="text" placeholder="Search entries…" value={search}
            onChange={e=>setSearch(e.target.value)} style={{ paddingLeft:38 }} />
        </div>
        {[
          { val:diffF, set:setDiffF, opts:[['all','All Difficulty'],['easy','Easy'],['medium','Medium'],['hard','Hard']] },
          { val:statF, set:setStatF, opts:[['all','All Status'],['solved','Solved'],['revisit','Revisit'],['stuck','Stuck']] },
          { val:typeF, set:setTypeF, opts:[['all','All Types'],['question','Question'],['concept','Concept'],['theory','Theory']] },
        ].map((f,i) => (
          <select key={i} value={f.val} onChange={e=>f.set(e.target.value)}
            style={{ width:'auto', padding:'10px 14px' }}>
            {f.opts.map(([v,l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        ))}
      </div>

      <div style={{ fontSize:13, color:'var(--text3)', marginBottom:14 }}>
        {filtered.length} of {entries.length} entries
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="ti-file-off" title="No entries found"
          action={<button className="btn btn-primary btn-sm" onClick={() => { setEditEntry(null); setShowForm(true) }}>
            Add first entry</button>} />
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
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
            if (editEntry) setEntries(p => p.map(x => x.id===saved.id ? saved : x))
            else setEntries(p => [saved, ...p])
            setShowForm(false); setEditEntry(null)
          }} />
      )}
    </div>
  )
}

function EntryRow({ entry, subjectColor, onOpen, onEdit, onDelete, onToggleRevise }) {
  const tags = Array.isArray(entry.tags) ? entry.tags : JSON.parse(entry.tags||'[]')
  return (
    <div className="card" style={{ display:'flex', alignItems:'center', gap:14, padding:'15px 18px',
      borderLeft:`3px solid ${subjectColor}`, cursor:'pointer' }}>
      <div style={{ flex:1, minWidth:0 }} onClick={onOpen}>
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:6 }}>
          <span style={{ fontWeight:600, fontSize:15 }}>{entry.title}</span>
          <span className={`badge badge-${entry.difficulty}`}>{entry.difficulty}</span>
          <span className={`badge badge-${entry.status}`}>{entry.status}</span>
          <span className={`badge badge-${entry.type}`}>{entry.type}</span>
          {entry.needs_revision && (
            <span style={{ fontSize:12, color:'var(--amber)', display:'flex', alignItems:'center', gap:3 }}>
              <i className="ti ti-refresh-alert" />Revision
            </span>
          )}
        </div>
        <div style={{ display:'flex', gap:10, fontSize:12, color:'var(--text3)', alignItems:'center', flexWrap:'wrap' }}>
          {entry.source && <span style={{ fontFamily:'var(--mono)', color:'var(--accent2)' }}>{entry.source}</span>}
          {entry.time_complexity && <span>Time: <code style={{ fontFamily:'var(--mono)', color:'var(--green)' }}>{entry.time_complexity}</code></span>}
          {entry.code && <span style={{ display:'flex', alignItems:'center', gap:3 }}><i className="ti ti-code" style={{ fontSize:13 }} />has code</span>}
          {tags.map(t => (
            <span key={t} style={{ background:'var(--accentbg)', color:'var(--accent2)', border:'1px solid var(--accentbd)',
              borderRadius:20, padding:'1px 8px', fontSize:11, fontFamily:'var(--mono)' }}>#{t}</span>
          ))}
          <span style={{ marginLeft:'auto' }}>{format(new Date(entry.created_at),'MMM d, yyyy')}</span>
        </div>
      </div>
      <div style={{ display:'flex', gap:5, flexShrink:0 }}>
        <button className={`btn btn-sm ${entry.needs_revision?'btn-revise':'btn-ghost'}`}
          onClick={e => { e.stopPropagation(); onToggleRevise() }} title="Toggle revision">
          <i className="ti ti-refresh-alert" />
        </button>
        <button className="btn btn-icon-sm btn-ghost" onClick={e => { e.stopPropagation(); onEdit() }}>
          <i className="ti ti-edit" style={{ fontSize:15 }} />
        </button>
        <button className="btn btn-icon-sm btn-ghost" style={{ color:'var(--text3)' }}
          onClick={e => { e.stopPropagation(); onDelete() }}>
          <i className="ti ti-trash" style={{ fontSize:15 }} />
        </button>
      </div>
    </div>
  )
}

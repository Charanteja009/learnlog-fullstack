import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { subjectsAPI, subtopicsAPI, entriesAPI } from '../api/index.js'
import { PageLoader, PageError, EmptyState } from '../components/UI.jsx'
import SubtopicFormModal from '../components/SubtopicFormModal.jsx'
import SubjectFormModal from '../components/SubjectFormModal.jsx'

export default function SubjectPage() {
  const { subjectId } = useParams()
  const navigate = useNavigate()
  const [subject,   setSubject]   = useState(null)
  const [subtopics, setSubtopics] = useState([])
  const [entries,   setEntries]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)
  const [showForm,  setShowForm]  = useState(false)
  const [showEdit,  setShowEdit]  = useState(false)
  const [editSub,   setEditSub]   = useState(null)

  async function load() {
    setLoading(true); setError(null)
    try {
      const [subjList, stRes, entRes] = await Promise.all([
        subjectsAPI.list(),
        subtopicsAPI.list(subjectId),
        entriesAPI.list({ subjectId }),
      ])
      const s = subjList.data.find(x => x.id === subjectId)
      if (!s) { setError('Subject not found'); return }
      setSubject(s)
      setSubtopics(stRes.data)
      setEntries(entRes.data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load')
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [subjectId])

  const handleDeleteSubtopic = async (id, name) => {
    if (!confirm(`Delete "${name}" and all its entries?`)) return
    await subtopicsAPI.delete(id)
    setSubtopics(p => p.filter(s => s.id !== id))
    setEntries(p => p.filter(e => e.subtopic_id !== id))
  }

  if (loading) return <PageLoader />
  if (error || !subject) return <PageError message={error} onRetry={load} />

  const totalSolved = entries.filter(e => e.status === 'solved').length
  const needRevision = entries.filter(e => e.needs_revision).length

  return (
    <div style={{ flex:1, padding:'36px 44px', overflow:'auto' }} className="fade-in">
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:28 }}>
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div style={{ width:54, height:54, borderRadius:14, background:subject.color+'20',
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <i className={`ti ${subject.icon}`} style={{ color:subject.color, fontSize:26 }} />
          </div>
          <div>
            <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.025em' }}>{subject.name}</h1>
            <p style={{ color:'var(--text2)', fontSize:14, marginTop:3 }}>
              {entries.length} entries · {subtopics.length} subtopics
            </p>
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn-sm btn-ghost" onClick={() => setShowEdit(true)}>
            <i className="ti ti-edit" />Edit subject
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <i className="ti ti-plus" />New Subtopic
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:28 }}>
        {[
          { label:'Total',    value:entries.length,  color:'var(--text)'  },
          { label:'Solved',   value:totalSolved,     color:'var(--green)' },
          { label:'Revision', value:needRevision,    color:'var(--amber)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding:'15px 20px', display:'flex', gap:12, alignItems:'center' }}>
            <span style={{ fontSize:26, fontWeight:800, fontFamily:'var(--mono)', color:s.color }}>{s.value}</span>
            <span style={{ fontSize:13, color:'var(--text3)' }}>{s.label}</span>
          </div>
        ))}
      </div>

      {subtopics.length === 0 ? (
        <EmptyState icon="ti-folders" title="No subtopics yet"
          subtitle="Create subtopics to organise your entries by topic"
          action={<button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <i className="ti ti-plus" />Create first subtopic</button>} />
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(290px, 1fr))', gap:16 }}>
          {subtopics.map(st => {
            const stEntries = entries.filter(e => e.subtopic_id === st.id)
            const solved    = stEntries.filter(e => e.status==='solved').length
            const rev       = stEntries.filter(e => e.needs_revision).length
            const pct = stEntries.length ? Math.round(solved/stEntries.length*100) : 0
            const kp = Array.isArray(st.key_points) ? st.key_points : JSON.parse(st.key_points || '[]')
            return (
              <div key={st.id} className="card" style={{ cursor:'pointer', padding:'20px 22px', position:'relative' }}
                onClick={() => navigate(`/subject/${subjectId}/subtopic/${st.id}`)}>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:12 }}>
                  <div style={{ width:40, height:40, borderRadius:10, background:subject.color+'18',
                    display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <i className="ti ti-tag" style={{ color:subject.color, fontSize:18 }} />
                  </div>
                  <div style={{ display:'flex', gap:4 }} onClick={e => e.stopPropagation()}>
                    <button className="btn btn-icon-sm btn-ghost"
                      onClick={() => { setEditSub(st); setShowForm(true) }}>
                      <i className="ti ti-edit" style={{ fontSize:14 }} />
                    </button>
                    <button className="btn btn-icon-sm btn-ghost" style={{ color:'var(--red)' }}
                      onClick={() => handleDeleteSubtopic(st.id, st.name)}>
                      <i className="ti ti-trash" style={{ fontSize:14 }} />
                    </button>
                  </div>
                </div>
                <div style={{ fontWeight:700, fontSize:16, marginBottom:8, letterSpacing:'-0.01em' }}>{st.name}</div>
                {kp.slice(0,2).map((p,i) => (
                  <div key={i} style={{ display:'flex', gap:6, alignItems:'flex-start', marginBottom:3 }}>
                    <span style={{ color:subject.color, fontSize:12, marginTop:2 }}>›</span>
                    <span style={{ fontSize:12, color:'var(--text2)', lineHeight:1.5 }}>{p}</span>
                  </div>
                ))}
                {kp.length > 2 && <span style={{ fontSize:11, color:'var(--text3)' }}>+{kp.length-2} more</span>}
                <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:14 }}>
                  <span style={{ fontSize:13, color:'var(--text3)' }}>{stEntries.length} entries</span>
                  {rev > 0 && <span style={{ fontSize:12, color:'var(--amber)', display:'flex', alignItems:'center', gap:3 }}>
                    <i className="ti ti-refresh-alert" style={{ fontSize:13 }} />{rev}
                  </span>}
                  <div style={{ flex:1 }} />
                  {stEntries.length > 0 && (
                    <>
                      <div style={{ width:48, height:4, background:'var(--bg4)', borderRadius:2 }}>
                        <div style={{ height:'100%', width:`${pct}%`, background:subject.color, borderRadius:2 }} />
                      </div>
                      <span style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)' }}>{pct}%</span>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showForm && (
        <SubtopicFormModal subjectId={subjectId} subjectColor={subject.color}
          subtopic={editSub}
          onClose={() => { setShowForm(false); setEditSub(null) }}
          onSaved={(saved) => {
            if (editSub) setSubtopics(p => p.map(x => x.id===saved.id ? saved : x))
            else setSubtopics(p => [...p, saved])
            setShowForm(false); setEditSub(null)
          }} />
      )}
      {showEdit && (
        <SubjectFormModal subject={subject}
          onClose={() => setShowEdit(false)}
          onSaved={(saved) => { setSubject(saved); setShowEdit(false) }} />
      )}
    </div>
  )
}

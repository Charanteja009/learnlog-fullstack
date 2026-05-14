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
    <div className="fade-in">
      <header style={{ marginBottom: '48px', borderBottom: 'var(--border-thick)', paddingBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ 
            width: 80, height: 80, background: subject.color, border: 'var(--border-thick)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--white)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <i className={`ti ${subject.icon}`} style={{ fontSize: 40 }} />
          </div>
          <div>
            <h1 style={{ fontSize: '3rem', margin: 0, lineHeight: 1 }}>{subject.name}</h1>
            <p style={{ fontWeight: 700, textTransform: 'uppercase', marginTop: '8px' }}>
              {entries.length} entries · {subtopics.length} subtopics
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-ghost" onClick={() => setShowEdit(true)}>
            <i className="ti ti-edit" /> Edit
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <i className="ti ti-plus" /> New Subtopic
          </button>
        </div>
      </header>

      {/* Stats Blocks */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '48px' }}>
        {[
          { label: 'Total Entries', value: entries.length, bg: 'var(--white)', decor: 'decor-circle' },
          { label: 'Mastered', value: totalSolved, bg: 'var(--blue)', color: 'var(--white)', decor: 'decor-triangle' },
          { label: 'Needs Revision', value: needRevision, bg: 'var(--yellow)', decor: '' },
        ].map(s => (
          <div key={s.label} className={`card ${s.decor}`} style={{ background: s.bg, color: s.color || 'var(--fg)', padding: '20px' }}>
            <div style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1, fontFamily: 'var(--mono)' }}>{s.value}</div>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', marginTop: '8px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="sec-label">Modules</div>

      {subtopics.length === 0 ? (
        <EmptyState icon="ti-folders" title="No modules yet"
          subtitle="Create subtopics to organize your entries."
          action={<button className="btn btn-primary" onClick={() => setShowForm(true)}><i className="ti ti-plus" /> Create Subtopic</button>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {subtopics.map((st, index) => {
            const stEntries = entries.filter(e => e.subtopic_id === st.id)
            const solved    = stEntries.filter(e => e.status==='solved').length
            const rev       = stEntries.filter(e => e.needs_revision).length
            const pct = stEntries.length ? Math.round(solved/stEntries.length*100) : 0
            const kp = Array.isArray(st.key_points) ? st.key_points : JSON.parse(st.key_points || '[]')
            
            // Alternate decorators for visual rhythm
            const decor = index % 3 === 0 ? 'decor-circle' : index % 3 === 1 ? 'decor-triangle' : ''

            return (
              <div 
                key={st.id} 
                className={`card card-hoverable ${decor}`}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }}
                onClick={() => navigate(`/subject/${subjectId}/subtopic/${st.id}`)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '2px solid var(--fg)', paddingBottom: '16px', marginBottom: '16px' }}>
                  <div style={{ fontWeight: 900, fontSize: '1.25rem', textTransform: 'uppercase' }}>{st.name}</div>
                  <div style={{ display: 'flex', gap: '4px' }} onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" style={{ padding: '6px' }} onClick={() => { setEditSub(st); setShowForm(true) }}>
                      <i className="ti ti-edit" />
                    </button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleDeleteSubtopic(st.id, st.name)}>
                      <i className="ti ti-trash" />
                    </button>
                  </div>
                </div>

                <div style={{ flex: 1, marginBottom: '24px' }}>
                  {kp.slice(0, 2).map((p, i) => (
                    <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div style={{ width: 8, height: 8, background: 'var(--fg)', marginTop: '6px' }} />
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{p}</span>
                    </div>
                  ))}
                  {kp.length > 2 && <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase' }}>+ {kp.length - 2} MORE</span>}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span className="badge" style={{ background: 'var(--white)' }}>{stEntries.length} ITEMS</span>
                  {rev > 0 && <span className="badge badge-revisit"><i className="ti ti-refresh-alert"/> {rev}</span>}
                  <div style={{ flex: 1 }} />
                  {stEntries.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100px' }}>
                      <div style={{ flex: 1, height: '8px', border: '2px solid var(--fg)', background: 'var(--white)' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--blue)' }} />
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 900 }}>{pct}%</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showForm && (
        <SubtopicFormModal subjectId={subjectId} subjectColor={subject.color} subtopic={editSub}
          onClose={() => { setShowForm(false); setEditSub(null) }}
          onSaved={(saved) => {
            if (editSub) setSubtopics(p => p.map(x => x.id === saved.id ? saved : x))
            else setSubtopics(p => [...p, saved])
            setShowForm(false); setEditSub(null)
          }} />
      )}
      {showEdit && (
        <SubjectFormModal subject={subject} onClose={() => setShowEdit(false)}
          onSaved={(saved) => { setSubject(saved); setShowEdit(false) }} />
      )}
    </div>
  )
}
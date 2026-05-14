import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { subjectsAPI, subtopicsAPI, entriesAPI } from '../api/index.js'
import { PageLoader, PageError } from '../components/UI.jsx'
import EntryFormModal from '../components/EntryFormModal.jsx'
import { format } from 'date-fns'

export default function EntryDetail() {
  const { subjectId, subtopicId, entryId } = useParams()
  const navigate = useNavigate()
  const [subject,   setSubject]   = useState(null)
  const [subtopic,  setSubtopic]  = useState(null)
  const [entry,     setEntry]     = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)
  const [showEdit,  setShowEdit]  = useState(false)
  const [showHint,  setShowHint]  = useState(false)
  const [showCode,  setShowCode]  = useState(false)
  const [copied,    setCopied]    = useState(false)
  const [saving,    setSaving]    = useState(false)

  async function load() {
    setLoading(true); setError(null)
    try {
      const [subjList, stList, entRes] = await Promise.all([
        subjectsAPI.list(),
        subtopicsAPI.list(subjectId),
        entriesAPI.get(entryId),
      ])
      setSubject(subjList.data.find(x => x.id === subjectId))
      setSubtopic(stList.data.find(x => x.id === subtopicId))
      setEntry(entRes.data)
    } catch(e) { setError(e.response?.data?.error || 'Failed to load') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [entryId])

  const handleToggleRevision = async () => {
    setSaving(true)
    try {
      const res = await entriesAPI.toggleRevision(entry.id)
      setEntry(e => ({ ...e, needs_revision: res.data.needs_revision }))
    } finally { setSaving(false) }
  }

  const handleMarkReviewed = async () => {
    setSaving(true)
    try {
      const res = await entriesAPI.markReviewed(entry.id)
      setEntry(res.data)
    } finally { setSaving(false) }
  }

  const copyCode = () => {
    navigator.clipboard.writeText(entry.code || '').then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  if (loading) return <PageLoader />
  if (error || !entry) return <PageError message={error} onRetry={load} />

  const steps     = Array.isArray(entry.steps)      ? entry.steps      : JSON.parse(entry.steps     || '[]')
  const keyPoints = Array.isArray(entry.key_points) ? entry.key_points : JSON.parse(entry.key_points|| '[]')
  const tags      = Array.isArray(entry.tags)       ? entry.tags       : JSON.parse(entry.tags      || '[]')

  return (
    <div style={{ 
      display: showCode ? 'grid' : 'block', 
      gridTemplateColumns: showCode ? '1fr 1fr' : '1fr', 
      gap: '48px',
      height: showCode ? 'calc(100vh - 96px)' : 'auto', 
      alignItems: 'start'
    }}>

      {/* ── Main Content Panel ── */}
      <div className="fade-in" style={{ overflowY: showCode ? 'auto' : 'visible', height: showCode ? '100%' : 'auto', paddingRight: showCode ? '8px' : '0' }}>
        
        {/* Structural Breadcrumbs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', fontWeight: 900, textTransform: 'uppercase' }}>
          <span style={{ cursor: 'pointer', borderBottom: '2px solid var(--fg)' }} onClick={() => navigate(`/subject/${subjectId}`)}>{subject?.name}</span>
          <i className="ti ti-chevron-right" style={{ fontSize: 16 }} />
          <span style={{ cursor: 'pointer', borderBottom: '2px solid var(--fg)' }} onClick={() => navigate(`/subject/${subjectId}/subtopic/${subtopicId}`)}>{subtopic?.name}</span>
          <i className="ti ti-chevron-right" style={{ fontSize: 16 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>{entry.title}</span>
        </div>

        <h1 style={{ fontSize: '4rem', marginBottom: '24px' }}>{entry.title}</h1>

        {/* Badges Row */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '24px' }}>
          <span className={`badge badge-${entry.difficulty.toLowerCase()}`}>{entry.difficulty}</span>
          <span className={`badge badge-${entry.status.toLowerCase()}`}>{entry.status}</span>
          <span className="badge" style={{ background: 'var(--white)' }}>{entry.type}</span>
          {entry.source && (
            <span className="badge" style={{ background: 'var(--fg)', color: 'var(--white)' }}>
              <i className="ti ti-link" style={{ marginRight: 4 }} /> {entry.source}
            </span>
          )}
          {tags.map(t => (
            <span key={t} className="badge" style={{ background: 'transparent' }}>#{t}</span>
          ))}
          {entry.needs_revision && (
            <span className="badge badge-revisit"><i className="ti ti-refresh-alert" /> REVISION</span>
          )}
        </div>

        <div style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', display: 'flex', gap: '24px', marginBottom: '48px' }}>
          <span>ADDED: {format(new Date(entry.created_at), 'MMM d, yyyy')}</span>
          {entry.review_at && <span>NEXT REVIEW: {format(new Date(entry.review_at), 'MMM d')}</span>}
          <span>REVIEWS: {entry.review_count}</span>
        </div>

        {/* Actions - Thick Bauhaus Buttons */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '48px', borderBottom: 'var(--border-thick)', paddingBottom: '32px' }}>
          <button className="btn" onClick={() => setShowEdit(true)}>
            <i className="ti ti-edit" /> Edit
          </button>
          <button className={`btn ${entry.needs_revision ? 'btn-yellow' : ''}`} disabled={saving} onClick={handleToggleRevision}>
            <i className="ti ti-refresh-alert" /> {entry.needs_revision ? 'Unflag Revision' : 'Flag Revision'}
          </button>
          <button className="btn" style={{ background: 'var(--blue)', color: 'var(--white)' }} disabled={saving} onClick={handleMarkReviewed}>
            <i className="ti ti-check" /> Mark Mastered
          </button>
          {entry.code && (
            <button className="btn" style={showCode ? { background: 'var(--fg)', color: 'var(--white)' } : {}} onClick={() => setShowCode(v => !v)}>
              <i className="ti ti-code" /> {showCode ? 'Close Code' : 'View Code'}
            </button>
          )}
        </div>

        {/* Hint Section (Solid Yellow Block) */}
        {entry.hint && (
          <div style={{ marginBottom: '48px' }}>
            <div className="sec-label">Hint / Concept</div>
            {!showHint ? (
              <button className="btn btn-yellow" onClick={() => setShowHint(true)}>
                <i className="ti ti-eye" /> Reveal Hint
              </button>
            ) : (
              <div className="card fade-in decor-circle" style={{ background: 'var(--yellow)' }}>
                <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 500, lineHeight: 1.5 }}>{entry.hint}</p>
              </div>
            )}
          </div>
        )}

        {/* Steps Section (White Block) */}
        {steps.length > 0 && (
          <div style={{ marginBottom: '48px' }}>
            <div className="sec-label">Approach / Steps</div>
            <div className="card decor-triangle" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {steps.map((s, i) => (
                <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', paddingBottom: '16px', borderBottom: i === steps.length - 1 ? 'none' : '2px solid var(--fg)' }}>
                  <div style={{
                    width: 32, height: 32, background: 'var(--fg)', color: 'var(--white)',
                    fontSize: 16, fontWeight: 900, fontFamily: 'var(--mono)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    {i + 1}
                  </div>
                  <p style={{ fontSize: '1.1rem', fontWeight: 500, lineHeight: 1.5, margin: 0, paddingTop: '4px' }}>{s}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Key Points Section (Red Block) */}
        {keyPoints.length > 0 && (
          <div style={{ marginBottom: '48px' }}>
            <div className="sec-label">Key Takeaways</div>
            <div className="card decor-circle" style={{ background: 'var(--red)', color: 'var(--white)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {keyPoints.map((kp, i) => (
                  <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ width: 12, height: 12, background: 'var(--white)', marginTop: '8px' }} />
                    <span style={{ fontSize: '1.1rem', fontWeight: 500, lineHeight: 1.5 }}>{kp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Complexity Section */}
        {entry.type !== 'theory' && (entry.time_complexity || entry.space_complexity) && (
          <div style={{ marginBottom: '48px' }}>
            <div className="sec-label">Complexity</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              {entry.time_complexity && (
                <div className="card decor-triangle" style={{ background: 'var(--white)' }}>
                  <div style={{ fontSize: 13, fontWeight: 900, textTransform: 'uppercase', marginBottom: '8px' }}>Time</div>
                  <code style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 900 }}>{entry.time_complexity}</code>
                </div>
              )}
              {entry.space_complexity && (
                <div className="card decor-circle" style={{ background: 'var(--blue)', color: 'var(--white)' }}>
                  <div style={{ fontSize: 13, fontWeight: 900, textTransform: 'uppercase', marginBottom: '8px' }}>Space</div>
                  <code style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 900 }}>{entry.space_complexity}</code>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Side Code Panel (Stark Black Block) ── */}
      {showCode && entry.code && (
        <div className="card fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', padding: 0, background: 'var(--fg)', color: 'var(--white)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderBottom: '4px solid var(--muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontWeight: 900, fontSize: '1.2rem', textTransform: 'uppercase' }}>IMPLEMENTATION</span>
              {entry.code_language && (
                <span className="badge" style={{ background: 'var(--blue)', color: 'var(--white)', borderColor: 'var(--white)', boxShadow: '2px 2px 0px 0px white' }}>
                  {entry.code_language}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-sm" style={{ background: 'var(--white)', color: 'var(--fg)' }} onClick={copyCode}>
                <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} /> {copied ? 'COPIED' : 'COPY'}
              </button>
              <button className="btn btn-sm" style={{ background: 'var(--red)', color: 'var(--white)' }} onClick={() => setShowCode(false)}>
                <i className="ti ti-x" style={{ fontSize: 16 }} />
              </button>
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
            <pre style={{ fontFamily: 'var(--mono)', fontSize: 14, lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              <CodeHighlight code={entry.code} />
            </pre>
          </div>
        </div>
      )}

      {showEdit && (
        <EntryFormModal subjectId={subjectId} subtopicId={subtopicId} entry={entry}
          onClose={() => setShowEdit(false)}
          onSaved={(saved) => { setEntry(saved); setShowEdit(false) }} />
      )}
    </div>
  )
}

function CodeHighlight({ code }) {
  if (!code) return null
  const keywords = ['def','return','if','else','elif','for','while','in','not','and','or','True','False','None','class','import','from','pass','break','continue','lambda','with','as','try','except','finally','raise','yield','global','function','const','let','var','new','this','typeof','async','await','int','str','list','dict','set','bool','float']
  
  return code.split('\n').map((line, li) => {
    const ci = line.indexOf('#')
    const main = ci >= 0 ? line.slice(0, ci) : line
    const comment = ci >= 0 ? line.slice(ci) : ''
    const tokens = main.split(/(\b\w+\b|"[^"]*"|'[^']*'|\d+)/).filter(Boolean)
    return (
      <span key={li}>
        {tokens.map((tok, i) => {
          if (keywords.includes(tok)) return <span key={i} style={{ color: 'var(--yellow)', fontWeight: 700 }}>{tok}</span>
          if (/^["']/.test(tok))      return <span key={i} style={{ color: 'var(--blue)' }}>{tok}</span>
          if (/^\d+$/.test(tok))      return <span key={i} style={{ color: 'var(--red)' }}>{tok}</span>
          if (/^[A-Z]/.test(tok))     return <span key={i} style={{ color: 'var(--white)', fontWeight: 700 }}>{tok}</span>
          return <span key={i}>{tok}</span>
        })}
        {comment && <span style={{ color: 'var(--muted)', fontStyle: 'italic' }}>{comment}</span>}
        {'\n'}
      </span>
    )
  })
}
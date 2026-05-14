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
  const keyPoints = Array.isArray(entry.key_points)  ? entry.key_points : JSON.parse(entry.key_points|| '[]')
  const tags      = Array.isArray(entry.tags)        ? entry.tags       : JSON.parse(entry.tags      || '[]')

  return (
    <div style={{ flex:1, overflow:'auto', display: showCode ? 'grid' : 'flex',
      gridTemplateColumns: showCode ? '1fr 1fr' : undefined,
      flexDirection: showCode ? undefined : 'column' }}>

      {/* ── Main panel ── */}
      <div style={{ padding:'36px 44px', overflow:'auto' }} className="fade-in">
        {/* Breadcrumb */}
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:22, fontSize:13, color:'var(--text3)' }}>
          <span style={{ cursor:'pointer', color:'var(--text2)' }}
            onClick={() => navigate(`/subject/${subjectId}`)}>
            {subject?.name}
          </span>
          <i className="ti ti-chevron-right" style={{ fontSize:13 }} />
          <span style={{ cursor:'pointer', color:'var(--text2)' }}
            onClick={() => navigate(`/subject/${subjectId}/subtopic/${subtopicId}`)}>
            {subtopic?.name}
          </span>
          <i className="ti ti-chevron-right" style={{ fontSize:13 }} />
          <span style={{ color:'var(--text)', maxWidth:240, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {entry.title}
          </span>
        </div>

        {/* Title */}
        <h1 style={{ fontSize:28, fontWeight:800, letterSpacing:'-0.025em', marginBottom:14, lineHeight:1.3 }}>
          {entry.title}
        </h1>

        {/* Meta badges */}
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center', marginBottom:12 }}>
          <span className={`badge badge-${entry.difficulty}`}>{entry.difficulty}</span>
          <span className={`badge badge-${entry.status}`}>{entry.status}</span>
          <span className={`badge badge-${entry.type}`}>{entry.type}</span>
          {entry.source && (
            <span style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--accent2)',
              background:'var(--accentbg)', padding:'3px 10px', borderRadius:20 }}>
              {entry.source}
            </span>
          )}
          {tags.map(t => (
            <span key={t} style={{ fontFamily:'var(--mono)', fontSize:11, color:'var(--accent2)',
              background:'var(--accentbg)', border:'1px solid var(--accentbd)',
              padding:'3px 10px', borderRadius:20 }}>#{t}</span>
          ))}
          {entry.needs_revision && (
            <span style={{ fontSize:12, color:'var(--amber)', background:'var(--amberbg)',
              padding:'3px 10px', borderRadius:20, display:'flex', alignItems:'center', gap:4, fontWeight:500 }}>
              <i className="ti ti-refresh-alert" />Marked for revision
            </span>
          )}
        </div>

        {/* Info row */}
        <div style={{ fontSize:12, color:'var(--text3)', fontFamily:'var(--mono)',
          display:'flex', gap:16, marginBottom:24 }}>
          <span>Added {format(new Date(entry.created_at), 'MMM d, yyyy')}</span>
          {entry.review_at && <span>Next review: {format(new Date(entry.review_at), 'MMM d')}</span>}
          <span>Reviewed {entry.review_count}×</span>
        </div>

        {/* Action buttons */}
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:28 }}>
          <button className="btn btn-sm" onClick={() => setShowEdit(true)}>
            <i className="ti ti-edit" />Edit
          </button>
          <button
            className={`btn btn-sm ${entry.needs_revision ? 'btn-revise' : ''}`}
            style={!entry.needs_revision ? { borderColor:'var(--amberbd)', color:'var(--amber)', background:'var(--amberbg)' } : {}}
            disabled={saving} onClick={handleToggleRevision}>
            <i className="ti ti-refresh-alert" />
            {entry.needs_revision ? 'Remove from revision' : 'Mark for revision'}
          </button>
          <button className="btn btn-sm btn-green" disabled={saving} onClick={handleMarkReviewed}>
            <i className="ti ti-circle-check" />Mark reviewed
          </button>
          {entry.code && (
            <button className="btn btn-sm"
              style={showCode ? { background:'var(--accentbg)', borderColor:'var(--accentbd)', color:'var(--accent2)' } : {}}
              onClick={() => setShowCode(v => !v)}>
              <i className="ti ti-code" />{showCode ? 'Hide code' : 'Show code'}
            </button>
          )}
        </div>

        <div className="divider" />

        {/* Hint */}
        {entry.hint && (
          <Section title="Hint" icon="ti-bulb" color="var(--amber)">
            {!showHint ? (
              <button className="btn btn-sm"
                style={{ background:'var(--amberbg)', borderColor:'var(--amberbd)', color:'var(--amber)' }}
                onClick={() => setShowHint(true)}>
                <i className="ti ti-eye" />Reveal hint
              </button>
            ) : (
              <div className="fade-in" style={{
                background:'var(--amberbg)', borderLeft:'3px solid var(--amber)',
                borderRadius:'0 var(--r-sm) var(--r-sm) 0',
                padding:'14px 18px', fontSize:15, lineHeight:1.8, color:'var(--text)'
              }}>{entry.hint}</div>
            )}
          </Section>
        )}

        {/* Steps */}
        {steps.length > 0 && (
          <Section title="Approach / Steps" icon="ti-list-numbers" color="var(--accent2)">
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {steps.map((s, i) => (
                <div key={i} style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
                  <span style={{
                    width:28, height:28, borderRadius:'50%',
                    background:'var(--accentbg)', color:'var(--accent2)',
                    fontSize:12, fontWeight:700, fontFamily:'var(--mono)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    flexShrink:0, marginTop:2,
                  }}>{i+1}</span>
                  <p style={{ fontSize:15, lineHeight:1.75, paddingTop:2 }}>{s}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Key points */}
        {keyPoints.length > 0 && (
          <Section title="Key Points to Remember" icon="ti-star" color="var(--accent2)">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:8 }}>
              {keyPoints.map((kp, i) => (
                <div key={i} style={{
                  display:'flex', gap:8, alignItems:'flex-start',
                  background:'var(--bg3)', borderRadius:'var(--r-sm)', padding:'10px 14px',
                }}>
                  <i className="ti ti-arrow-right" style={{ color:subject?.color||'var(--accent)', fontSize:14, marginTop:3, flexShrink:0 }} />
                  <span style={{ fontSize:14, lineHeight:1.65 }}>{kp}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Complexity — hidden for theory */}
        {entry.type !== 'theory' && (entry.time_complexity || entry.space_complexity) && (
          <Section title="Complexity" icon="ti-chart-bar" color="var(--text2)">
            <div style={{ display:'flex', gap:16 }}>
              {entry.time_complexity && (
                <div style={{ background:'var(--bg3)', borderRadius:'var(--r-sm)', padding:'14px 20px' }}>
                  <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em' }}>Time</div>
                  <code style={{ fontFamily:'var(--mono)', fontSize:18, color:'var(--green)', fontWeight:600 }}>{entry.time_complexity}</code>
                </div>
              )}
              {entry.space_complexity && (
                <div style={{ background:'var(--bg3)', borderRadius:'var(--r-sm)', padding:'14px 20px' }}>
                  <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em' }}>Space</div>
                  <code style={{ fontFamily:'var(--mono)', fontSize:18, color:'var(--blue)', fontWeight:600 }}>{entry.space_complexity}</code>
                </div>
              )}
            </div>
          </Section>
        )}
      </div>

      {/* ── Code panel ── */}
      {showCode && entry.code && (
        <div style={{ borderLeft:'1px solid var(--border)', display:'flex',
          flexDirection:'column', background:'var(--code-bg)', overflow:'hidden' }}
          className="fade-in">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
            padding:'14px 20px', borderBottom:'1px solid var(--border)', background:'var(--bg2)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <i className="ti ti-code" style={{ color:'var(--accent2)', fontSize:18 }} />
              <span style={{ fontWeight:700, fontSize:14 }}>Solution</span>
              {entry.code_language && (
                <span style={{ fontSize:12, color:'var(--text3)', fontFamily:'var(--mono)',
                  background:'var(--bg4)', padding:'2px 8px', borderRadius:6 }}>
                  {entry.code_language}
                </span>
              )}
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <button className="btn btn-sm btn-ghost" onClick={copyCode}>
                <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} />
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button className="btn btn-icon-sm btn-ghost" onClick={() => setShowCode(false)}>
                <i className="ti ti-x" style={{ fontSize:15 }} />
              </button>
            </div>
          </div>
          <div style={{ flex:1, overflow:'auto', padding:'22px 26px' }}>
            <pre style={{ fontFamily:'var(--mono)', fontSize:13.5, lineHeight:1.85,
              color:'#e2e8f0', margin:0, whiteSpace:'pre-wrap', wordBreak:'break-word' }}>
              <CodeHighlight code={entry.code} lang={entry.code_language} />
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

function Section({ title, icon, color, children }) {
  return (
    <div style={{ marginBottom:28 }}>
      <div className="sec-label" style={{ marginBottom:14 }}>
        <i className={`ti ${icon}`} style={{ color: color||'var(--text3)', fontSize:16 }} />
        {title}
      </div>
      {children}
    </div>
  )
}

function CodeHighlight({ code }) {
  if (!code) return null
  const keywords = [
    'def','return','if','else','elif','for','while','in','not','and','or',
    'True','False','None','class','import','from','pass','break','continue',
    'lambda','with','as','try','except','finally','raise','yield','global',
    'function','const','let','var','new','this','typeof','async','await',
    'int','str','list','dict','set','bool','float',
  ]
  return code.split('\n').map((line, li) => {
    const ci = line.indexOf('#')
    const main = ci >= 0 ? line.slice(0, ci) : line
    const comment = ci >= 0 ? line.slice(ci) : ''
    const tokens = main.split(/(\b\w+\b|"[^"]*"|'[^']*'|\d+)/).filter(Boolean)
    return (
      <span key={li}>
        {tokens.map((tok, i) => {
          if (keywords.includes(tok)) return <span key={i} style={{ color:'#c792ea', fontWeight:500 }}>{tok}</span>
          if (/^["']/.test(tok))      return <span key={i} style={{ color:'#c3e88d' }}>{tok}</span>
          if (/^\d+$/.test(tok))      return <span key={i} style={{ color:'#f78c6c' }}>{tok}</span>
          if (/^[A-Z]/.test(tok))     return <span key={i} style={{ color:'#ffcb6b' }}>{tok}</span>
          return <span key={i}>{tok}</span>
        })}
        {comment && <span style={{ color:'#546e7a', fontStyle:'italic' }}>{comment}</span>}
        {'\n'}
      </span>
    )
  })
}

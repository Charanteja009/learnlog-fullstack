import { useState } from 'react'
import { entriesAPI } from '../api/index.js'

const DIFFS    = ['easy','medium','hard']
const STATUSES = ['revisit','solved','stuck']
const TYPES    = ['question','concept','theory']
const LANGS    = ['python','javascript','typescript','java','c++','c','go','rust','other']

export default function EntryFormModal({ subjectId, subtopicId, entry, onClose, onSaved }) {
  const isEdit = !!entry

  const [title,     setTitle]    = useState(entry?.title || '')
  const [type,      setType]     = useState(entry?.type  || 'question')
  const [diff,      setDiff]     = useState(entry?.difficulty || 'medium')
  const [status,    setStatus]   = useState(entry?.status || 'revisit')
  const [hint,      setHint]     = useState(entry?.hint || '')
  const [stepsText, setSteps]    = useState(() => {
    const s = entry?.steps
    if (!s) return ''
    return (Array.isArray(s) ? s : JSON.parse(s||'[]')).join('\n')
  })
  const [kpText, setKp] = useState(() => {
    const k = entry?.key_points
    if (!k) return ''
    return (Array.isArray(k) ? k : JSON.parse(k||'[]')).join('\n')
  })
  const [tags,      setTags]     = useState(() => Array.isArray(entry?.tags) ? entry.tags : JSON.parse(entry?.tags||'[]'))
  const [tagInput,  setTagInput] = useState('')
  const [code,      setCode]     = useState(entry?.code || '')
  const [codeLang,  setCodeLang] = useState(entry?.code_language || 'python')
  const [timeC,     setTimeC]    = useState(entry?.time_complexity || '')
  const [spaceC,    setSpaceC]   = useState(entry?.space_complexity || '')
  const [source,    setSource]   = useState(entry?.source || '')
  const [needsRev,  setNeedsRev] = useState(entry?.needs_revision || false)
  const [tab,       setTab]      = useState('main')
  const [error,     setError]    = useState('')
  const [saving,    setSaving]   = useState(false)

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, '-')
    if (t && !tags.includes(t)) setTags(p => [...p, t])
    setTagInput('')
  }

  const save = async () => {
    if (!title.trim()) { setError('Title is required'); return }
    setSaving(true); setError('')
    try {
      const data = {
        subjectId, subtopicId,
        title: title.trim(), type, difficulty: diff, status,
        hint: hint.trim(),
        steps:     stepsText.split('\n').map(s => s.trim()).filter(Boolean),
        keyPoints: kpText.split('\n').map(s => s.trim()).filter(Boolean),
        tags,
        code: code.trim(), codeLanguage: codeLang,
        timeComplexity:  type === 'theory' ? '' : timeC.trim(),
        spaceComplexity: type === 'theory' ? '' : spaceC.trim(),
        source: source.trim(), needsRevision: needsRev,
      }
      const res = isEdit
        ? await entriesAPI.update(entry.id, data)
        : await entriesAPI.create(data)
      onSaved(res.data)
    } catch(e) {
      setError(e.response?.data?.error || 'Failed to save')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal modal-wide">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
          <h2 style={{ fontSize:21, fontWeight:800, letterSpacing:'-0.02em' }}>
            {isEdit ? 'Edit entry' : 'New entry'}
          </h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}>
            <i className="ti ti-x" style={{ fontSize:18 }} />
          </button>
        </div>

        {error && <div className="error-banner" style={{ marginBottom:16 }}>
          <i className="ti ti-alert-circle" />{error}
        </div>}

        {/* Title */}
        <div className="form-group">
          <label>Title *</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Number of Islands, REST API Design, Gradient Descent…"
            autoFocus style={{ fontSize:15 }} />
        </div>

        {/* Type / Diff / Status */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, marginBottom:18 }}>
          <div>
            <label>Type</label>
            <div className="pill-group">
              {TYPES.map(t => (
                <button key={t} className={`pill-opt ${type===t?'active':''}`} onClick={() => setType(t)}>
                  {t[0].toUpperCase()+t.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label>Difficulty</label>
            <div className="pill-group">
              {DIFFS.map(d => (
                <button key={d} className={`pill-opt ${diff===d?'active':''}`}
                  style={diff===d ? {
                    background: d==='easy'?'var(--greenbg)': d==='medium'?'var(--amberbg)':'var(--redbg)',
                    borderColor: d==='easy'?'var(--greenbd)': d==='medium'?'var(--amberbd)':'var(--redbd)',
                    color: d==='easy'?'var(--green)': d==='medium'?'var(--amber)':'var(--red)',
                  } : {}}
                  onClick={() => setDiff(d)}>
                  {d[0].toUpperCase()+d.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {/* Revision toggle */}
        <div style={{ marginBottom:18 }}>
          <label style={{ cursor:'pointer', display:'flex', alignItems:'center', gap:10,
            width:'fit-content', textTransform:'none', fontSize:14 }}>
            <div onClick={() => setNeedsRev(v=>!v)} style={{
              width:44, height:24, borderRadius:12, cursor:'pointer',
              background: needsRev ? 'var(--amber)' : 'var(--bg5)',
              transition:'background 0.2s', position:'relative', flexShrink:0,
            }}>
              <div style={{
                position:'absolute', top:2,
                left: needsRev ? 22 : 2,
                width:20, height:20, borderRadius:'50%',
                background:'#fff', transition:'left 0.2s', boxShadow:'0 1px 3px rgba(0,0,0,0.3)',
              }} />
            </div>
            <span style={{ color: needsRev ? 'var(--amber)' : 'var(--text2)', fontWeight:500 }}>
              Mark for revision
            </span>
          </label>
        </div>

        {/* Tabs */}
        <div className="tab-bar">
          {[['main','📝 Details'],['code','💻 Code']].map(([t,l]) => (
            <button key={t} className={`tab-btn ${tab===t?'active':''}`} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>

        {tab === 'main' && (
          <div className="fade-in">
            <div className="form-group">
              <label>Hint — key insight when stuck</label>
              <textarea value={hint} onChange={e => setHint(e.target.value)}
                placeholder="Plain English. What's the core idea to remember?" rows={3} />
            </div>
            <div className="form-group">
              <label>Steps — one step per line</label>
              <textarea value={stepsText} onChange={e => setSteps(e.target.value)}
                placeholder={"Loop through every cell\nIf cell is 1 and unvisited → DFS\nMark all connected 1s visited\nReturn count"}
                rows={5} />
            </div>
            <div className="form-group">
              <label>Key points — one per line</label>
              <textarea value={kpText} onChange={e => setKp(e.target.value)}
                placeholder={"Can modify grid in-place to mark visited\nBFS and DFS both work\nTime: O(m×n)"}
                rows={4} />
            </div>

            {/* Tags */}
            <div className="form-group">
              <label>Tags</label>
              <div style={{ display:'flex', gap:8, marginBottom:10 }}>
                <input type="text" value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => { if(e.key==='Enter'||e.key===','){e.preventDefault();addTag()} }}
                  placeholder="Type a tag and press Enter  (e.g. graph, bfs, greedy)" style={{ flex:1 }} />
                <button className="btn btn-sm btn-primary" type="button" onClick={addTag}>Add</button>
              </div>
              {tags.length > 0 && (
                <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
                  {tags.map(t => (
                    <span key={t} style={{ display:'inline-flex', alignItems:'center', gap:5,
                      background:'var(--accentbg)', border:'1px solid var(--accentbd)',
                      color:'var(--accent2)', borderRadius:20,
                      padding:'4px 10px', fontSize:12, fontFamily:'var(--mono)' }}>
                      #{t}
                      <button onClick={() => setTags(p => p.filter(x=>x!==t))}
                        style={{ background:'none', border:'none', color:'var(--accent2)',
                          cursor:'pointer', fontSize:15, lineHeight:1, padding:0, opacity:0.7 }}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Complexity — hidden for theory */}
            {type !== 'theory' ? (
              <div className="form-row" style={{ gridTemplateColumns:'1fr 1fr 1fr' }}>
                <div><label>Time complexity</label>
                  <input type="text" value={timeC} onChange={e=>setTimeC(e.target.value)} placeholder="O(n·m)" /></div>
                <div><label>Space complexity</label>
                  <input type="text" value={spaceC} onChange={e=>setSpaceC(e.target.value)} placeholder="O(n·m)" /></div>
                <div><label>Source</label>
                  <input type="text" value={source} onChange={e=>setSource(e.target.value)} placeholder="LeetCode 200, GFG…" /></div>
              </div>
            ) : (
              <div className="form-group"><label>Source</label>
                <input type="text" value={source} onChange={e=>setSource(e.target.value)} placeholder="Book, article, video…" /></div>
            )}
          </div>
        )}

        {tab === 'code' && (
          <div className="fade-in">
            <div className="form-group">
              <label>Language</label>
              <div className="pill-group" style={{ flexWrap:'wrap' }}>
                {LANGS.map(l => (
                  <button key={l} className={`pill-opt ${codeLang===l?'active':''}`}
                    onClick={() => setCodeLang(l)}>{l}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Code</label>
              <textarea value={code} onChange={e => setCode(e.target.value)}
                placeholder="Paste or type your solution code here…"
                style={{ fontFamily:'var(--mono)', fontSize:13.5, lineHeight:1.75,
                  background:'var(--code-bg)', color:'#e2e8f0', minHeight:280, padding:'16px 18px' }} />
            </div>
          </div>
        )}

        <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8,
          paddingTop:16, borderTop:'1px solid var(--border)' }}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving
              ? <span className="spinner" style={{ width:16, height:16 }} />
              : <i className={`ti ${isEdit?'ti-check':'ti-plus'}`} />}
            {isEdit ? 'Save changes' : 'Add entry'}
          </button>
        </div>
      </div>
    </div>
  )
}

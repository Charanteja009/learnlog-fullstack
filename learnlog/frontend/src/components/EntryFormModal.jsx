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
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '720px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, m: 0 }}>
            {isEdit ? 'Edit Entry' : 'New Entry'}
          </h2>
          <button className="btn btn-ghost btn-sm" style={{ padding: '6px' }} onClick={onClose}>
            <i className="ti ti-x" style={{ fontSize: 18 }} />
          </button>
        </div>

        {error && (
          <div style={{ background: 'var(--redbg)', color: 'var(--red)', padding: '12px', borderRadius: 'var(--r-sm)', fontSize: 13, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="ti ti-alert-circle" style={{ fontSize: 16 }} />{error}
          </div>
        )}

        <div className="form-group">
          <label>Title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Implement LRU Cache" autoFocus />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
          <div>
            <label>Type</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {TYPES.map(t => (
                <button key={t} className="btn btn-sm" style={{ flex: 1, background: type === t ? 'var(--text)' : 'var(--bg3)', color: type === t ? 'var(--bg)' : 'var(--text)', borderColor: 'transparent' }} onClick={() => setType(t)}>
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label>Difficulty</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {DIFFS.map(d => (
                <button key={d} className="btn btn-sm" style={{ 
                  flex: 1, 
                  background: diff === d ? `var(--${d === 'easy' ? 'green' : d === 'medium' ? 'amber' : 'red'})` : 'var(--bg3)', 
                  color: diff === d ? '#fff' : 'var(--text)', 
                  borderColor: 'transparent' 
                }} onClick={() => setDiff(d)}>
                  {d[0].toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} style={{ padding: '7px 12px', height: '32px' }}>
              {STATUSES.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {/* Custom Toggle Switch for Revision */}
        <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div onClick={() => setNeedsRev(!needsRev)} style={{ width: 44, height: 24, borderRadius: 12, background: needsRev ? 'var(--amber)' : 'var(--bg4)', cursor: 'pointer', position: 'relative', transition: 'var(--transition)' }}>
            <div style={{ position: 'absolute', top: 2, left: needsRev ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'var(--transition)', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: needsRev ? 'var(--amber)' : 'var(--text2)' }}>Flag for Revision</span>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid var(--border)', marginBottom: '24px' }}>
          {[
            { id: 'main', label: 'Details', icon: 'ti-file-text' },
            { id: 'code', label: 'Code Solution', icon: 'ti-code' }
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: '0 0 12px 0', borderBottom: `2px solid ${tab === t.id ? 'var(--text)' : 'transparent'}`, color: tab === t.id ? 'var(--text)' : 'var(--text3)', fontWeight: 600, fontSize: 14, transition: 'var(--transition)' }}>
              <i className={`ti ${t.icon}`} style={{ marginRight: '8px' }} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'main' && (
          <div className="fade-in">
            <div className="form-group">
              <label>Hint / Core Insight</label>
              <textarea value={hint} onChange={e => setHint(e.target.value)} placeholder="What's the trick to solving this?" rows={2} />
            </div>
            <div className="form-group">
              <label>Approach (One step per line)</label>
              <textarea value={stepsText} onChange={e => setSteps(e.target.value)} placeholder="1. Initialize pointers...&#10;2. Traverse array..." rows={4} />
            </div>
            <div className="form-group">
              <label>Key Takeaways (One per line)</label>
              <textarea value={kpText} onChange={e => setKp(e.target.value)} placeholder="Can be solved in-place...&#10;Watch out for edge cases..." rows={3} />
            </div>

            <div className="form-group">
              <label>Tags</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input type="text" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' || e.key === ','){ e.preventDefault(); addTag() } }} placeholder="e.g. array, two-pointers, graph..." style={{ flex: 1 }} />
                <button className="btn" type="button" onClick={addTag}>Add</button>
              </div>
              {tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {tags.map(t => (
                    <span key={t} className="badge" style={{ background: 'var(--bg3)', color: 'var(--text)', border: '1px solid var(--border)', fontFamily: 'var(--mono)', paddingRight: '4px' }}>
                      #{t}
                      <button onClick={() => setTags(p => p.filter(x => x !== t))} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', marginLeft: '6px' }}><i className="ti ti-x" /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {type !== 'theory' ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                <div className="form-group"><label>Time Complexity</label><input type="text" value={timeC} onChange={e => setTimeC(e.target.value)} placeholder="O(n)" /></div>
                <div className="form-group"><label>Space Complexity</label><input type="text" value={spaceC} onChange={e => setSpaceC(e.target.value)} placeholder="O(1)" /></div>
                <div className="form-group"><label>Source / Link</label><input type="text" value={source} onChange={e => setSource(e.target.value)} placeholder="LeetCode..." /></div>
              </div>
            ) : (
              <div className="form-group"><label>Source / Link</label><input type="text" value={source} onChange={e => setSource(e.target.value)} placeholder="Article, video..." /></div>
            )}
          </div>
        )}

        {tab === 'code' && (
          <div className="fade-in">
            <div className="form-group">
              <label>Language</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {LANGS.map(l => (
                  <button key={l} className="btn btn-sm" style={{ background: codeLang === l ? 'var(--bg4)' : 'var(--bg2)', borderColor: codeLang === l ? 'var(--text)' : 'var(--border)' }} onClick={() => setCodeLang(l)}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Solution Code</label>
              <textarea value={code} onChange={e => setCode(e.target.value)} placeholder="Paste your code here..." style={{ fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.6, background: 'var(--bg3)', minHeight: 300 }} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '24px', marginTop: '24px', borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? <span style={{ width: 14, height: 14, border: '2px solid', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : <i className={`ti ${isEdit ? 'ti-check' : 'ti-plus'}`} />}
            {isEdit ? 'Save Changes' : 'Create Entry'}
          </button>
        </div>
      </div>
    </div>
  )
}
import { useState } from 'react'
import { subtopicsAPI } from '../api/index.js'

export default function SubtopicFormModal({ subjectId, subtopic, subjectColor, onClose, onSaved }) {
  const isEdit = !!subtopic
  const [name,    setName]  = useState(subtopic?.name || '')
  const [notes,   setNotes] = useState(subtopic?.notes || '')
  const [kpInput, setKpIn]  = useState('')
  const [keyPoints,setKPs]  = useState(() => {
    const k = subtopic?.key_points
    if (!k) return []
    return Array.isArray(k) ? k : JSON.parse(k || '[]')
  })
  const [error,  setError]  = useState('')
  const [saving, setSaving] = useState(false)

  const addKP = () => {
    if (kpInput.trim()) { setKPs(k => [...k, kpInput.trim()]); setKpIn('') }
  }

  const save = async () => {
    if (!name.trim()) { setError('Name required'); return }
    setSaving(true); setError('')
    try {
      const data = { subjectId, name: name.trim(), notes, keyPoints }
      const res = isEdit
        ? await subtopicsAPI.update(subtopic.id, data)
        : await subtopicsAPI.create(data)
      onSaved(res.data)
    } catch(e) {
      setError(e.response?.data?.error || 'Failed to save')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth:520 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
          <h2 style={{ fontSize:20, fontWeight:800 }}>{isEdit ? 'Edit subtopic' : 'New subtopic'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}>
            <i className="ti ti-x" style={{ fontSize:18 }} />
          </button>
        </div>

        {error && <div className="error-banner" style={{ marginBottom:16 }}>
          <i className="ti ti-alert-circle" />{error}
        </div>}

        <div className="form-group">
          <label>Name *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. BFS / DFS, Graph Cycles, REST APIs, Transformers…"
            autoFocus onKeyDown={e => e.key==='Enter' && save()} />
        </div>

        <div className="form-group">
          <label>Key concepts</label>
          <div style={{ display:'flex', gap:8, marginBottom:10 }}>
            <input type="text" value={kpInput} onChange={e => setKpIn(e.target.value)}
              placeholder="Add a key concept…"
              onKeyDown={e => e.key==='Enter' && (e.preventDefault(), addKP())} />
            <button className="btn btn-sm btn-primary" type="button" onClick={addKP}>Add</button>
          </div>
          {keyPoints.length > 0 && (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {keyPoints.map((kp,i) => (
                <div key={i} style={{ display:'flex', gap:8, alignItems:'center',
                  background:'var(--bg3)', borderRadius:'var(--r-sm)', padding:'8px 12px' }}>
                  <span style={{ color: subjectColor||'var(--accent2)', fontWeight:700 }}>›</span>
                  <span style={{ flex:1, fontSize:14 }}>{kp}</span>
                  <button onClick={() => setKPs(k => k.filter((_,j)=>j!==i))}
                    style={{ background:'none', border:'none', cursor:'pointer',
                      color:'var(--text3)', fontSize:17, lineHeight:1, padding:'2px 4px' }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Notes <span style={{ fontWeight:400, textTransform:'none', color:'var(--text3)' }}>(optional)</span></label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Patterns, comparisons, study tips…" rows={3} />
        </div>

        <div style={{ display:'flex', gap:10, justifyContent:'flex-end',
          paddingTop:14, borderTop:'1px solid var(--border)' }}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width:16, height:16 }} /> : null}
            {isEdit ? 'Save changes' : 'Create subtopic'}
          </button>
        </div>
      </div>
    </div>
  )
}

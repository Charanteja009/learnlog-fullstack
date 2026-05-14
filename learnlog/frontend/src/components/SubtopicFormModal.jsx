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
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, m: 0 }}>{isEdit ? 'Edit Subtopic' : 'New Subtopic'}</h2>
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
          <label>Subtopic Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Arrays, Graph Cycles, OAuth..." autoFocus onKeyDown={e => e.key === 'Enter' && save()} />
        </div>

        <div className="form-group">
          <label>Key Concepts</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input type="text" value={kpInput} onChange={e => setKpIn(e.target.value)} placeholder="Add a key concept..." onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addKP())} />
            <button className="btn" type="button" onClick={addKP}>Add</button>
          </div>
          {keyPoints.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {keyPoints.map((kp, i) => (
                <div key={i} className="card" style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px 16px', background: 'var(--bg3)' }}>
                  <i className="ti ti-check" style={{ color: subjectColor || 'var(--text2)', fontSize: 14 }} />
                  <span style={{ flex: 1, fontSize: 14, color: 'var(--text)' }}>{kp}</span>
                  <button onClick={() => setKPs(k => k.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)' }}><i className="ti ti-x" style={{ fontSize: 16 }} /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-group" style={{ marginBottom: '32px' }}>
          <label>Notes <span style={{ fontWeight: 400, color: 'var(--text3)' }}>(Optional)</span></label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="General summary or study tips..." rows={3} />
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? <span style={{ width: 14, height: 14, border: '2px solid', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : null}
            {isEdit ? 'Save Changes' : 'Create Subtopic'}
          </button>
        </div>
      </div>
    </div>
  )
}
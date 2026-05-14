import { useState } from 'react'
import { subjectsAPI } from '../api/index.js'

const COLORS = ['#6c5ce7','#00cec9','#f5c542','#63b3ff','#ff6b6b','#a29bfe',
                '#55efc4','#fd79a8','#e17055','#0984e3','#b2bec3','#00b894']
const ICONS  = ['ti-binary-tree','ti-server','ti-brain','ti-sparkles','ti-database',
                'ti-code','ti-chart-dots','ti-cpu','ti-topology-star','ti-cube',
                'ti-atom','ti-math','ti-book','ti-terminal','ti-devices',
                'ti-puzzle','ti-rocket','ti-shield','ti-globe','ti-chart-bar']

export default function SubjectFormModal({ subject, onClose, onSaved }) {
  const isEdit = !!subject
  const [name,  setName]  = useState(subject?.name  || '')
  const [color, setColor] = useState(subject?.color || '#6c5ce7')
  const [icon,  setIcon]  = useState(subject?.icon  || 'ti-folder')
  const [error, setError] = useState('')
  const [saving,setSaving]= useState(false)

  const save = async () => {
    if (!name.trim()) { setError('Name required'); return }
    setSaving(true); setError('')
    try {
      const data = { name: name.trim(), color, icon }
      const res = isEdit
        ? await subjectsAPI.update(subject.id, data)
        : await subjectsAPI.create(data)
      onSaved(res.data)
    } catch(e) {
      setError(e.response?.data?.error || 'Failed to save')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth:480 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
          <h2 style={{ fontSize:20, fontWeight:800 }}>{isEdit ? 'Edit subject' : 'New subject'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}>
            <i className="ti ti-x" style={{ fontSize:18 }} />
          </button>
        </div>

        {error && <div className="error-banner" style={{ marginBottom:16 }}>
          <i className="ti ti-alert-circle" />{error}
        </div>}

        {/* Preview */}
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:22,
          padding:'14px 18px', background:'var(--bg3)',
          borderRadius:'var(--r)', border:'1px solid var(--border)' }}>
          <div style={{ width:48, height:48, borderRadius:14, background:color+'20',
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <i className={`ti ${icon}`} style={{ color, fontSize:24 }} />
          </div>
          <div>
            <div style={{ fontWeight:700, fontSize:17 }}>{name || 'Subject name'}</div>
            <div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>Preview</div>
          </div>
        </div>

        <div className="form-group">
          <label>Name *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. System Design, DevOps, React, OS…" autoFocus />
        </div>

        <div className="form-group">
          <label>Color</label>
          <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{
                width:32, height:32, borderRadius:'50%', background:c, padding:0,
                border: color===c ? '3px solid white' : '3px solid transparent',
                outline: color===c ? `2px solid ${c}` : 'none',
                cursor:'pointer', transition:'all 0.12s',
              }} />
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Icon</label>
          <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
            {ICONS.map(ic => (
              <button key={ic} onClick={() => setIcon(ic)} className="btn btn-sm"
                style={{
                  padding:'7px 9px',
                  background: icon===ic ? color+'22' : undefined,
                  borderColor: icon===ic ? color : undefined,
                  color: icon===ic ? color : undefined,
                }}>
                <i className={`ti ${ic}`} style={{ fontSize:17 }} />
              </button>
            ))}
          </div>
        </div>

        <div style={{ display:'flex', gap:10, justifyContent:'flex-end',
          paddingTop:14, borderTop:'1px solid var(--border)' }}>
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? <span className="spinner" style={{ width:16, height:16 }} /> : null}
            {isEdit ? 'Save changes' : 'Create subject'}
          </button>
        </div>
      </div>
    </div>
  )
}

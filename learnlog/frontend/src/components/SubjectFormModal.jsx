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
  const [icon,  setIcon]  = useState(subject?.icon  || 'ti-book')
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
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, m: 0 }}>{isEdit ? 'Edit Subject' : 'New Subject'}</h2>
          <button className="btn btn-ghost btn-sm" style={{ padding: '6px' }} onClick={onClose}>
            <i className="ti ti-x" style={{ fontSize: 18 }} />
          </button>
        </div>

        {error && (
          <div style={{ background: 'var(--redbg)', color: 'var(--red)', padding: '12px', borderRadius: 'var(--r-sm)', fontSize: 13, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="ti ti-alert-circle" style={{ fontSize: 16 }} />{error}
          </div>
        )}

        {/* Live Preview */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', padding: '16px' }}>
          <div style={{ 
            width: 48, height: 48, borderRadius: 'var(--r-sm)', background: `color-mix(in srgb, ${color} 15%, transparent)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
          }}>
            <i className={`ti ${icon}`} style={{ color, fontSize: 24 }} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 16, color: 'var(--text)' }}>{name || 'Subject Name'}</div>
            <div style={{ fontSize: 13, color: 'var(--text3)' }}>Preview</div>
          </div>
        </div>

        <div className="form-group">
          <label>Subject Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. System Design, DevOps, React..." autoFocus />
        </div>

        <div className="form-group">
          <label>Theme Color</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{
                width: 32, height: 32, borderRadius: '50%', background: c, padding: 0,
                border: color === c ? '2px solid var(--bg)' : '2px solid transparent',
                outline: color === c ? `2px solid ${c}` : 'none',
                cursor: 'pointer', transition: 'all var(--transition)',
              }} />
            ))}
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '32px' }}>
          <label>Icon</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {ICONS.map(ic => (
              <button key={ic} onClick={() => setIcon(ic)} className="btn btn-sm" style={{
                background: icon === ic ? `color-mix(in srgb, ${color} 15%, transparent)` : 'var(--bg3)',
                borderColor: icon === ic ? color : 'transparent',
                color: icon === ic ? color : 'var(--text2)',
                padding: '8px 10px'
              }}>
                <i className={`ti ${ic}`} style={{ fontSize: 18 }} />
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? <span style={{ width: 14, height: 14, border: '2px solid', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /> : null}
            {isEdit ? 'Save Changes' : 'Create Subject'}
          </button>
        </div>
      </div>
    </div>
  )
}
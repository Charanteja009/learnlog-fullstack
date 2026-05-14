export function PageLoader() {
  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <span style={{ 
          width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--border)', 
          borderTopColor: 'var(--text)', animation: 'spin 1s linear infinite' 
        }} />
        <p style={{ color: 'var(--text3)', fontSize: 14, fontWeight: 500 }}>Loading...</p>
      </div>
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

export function PageError({ message, onRetry }) {
  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ textAlign: 'center', maxWidth: 400, padding: '40px 32px' }}>
        <div style={{ width: 48, height: 48, borderRadius: 'var(--r-sm)', background: 'var(--redbg)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
           <i className="ti ti-wifi-off" style={{ fontSize: 24 }} />
        </div>
        <p style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>Failed to load data</p>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: '24px', lineHeight: 1.6 }}>{message}</p>
        {onRetry && (
          <button className="btn" onClick={onRetry}>
            <i className="ti ti-refresh" /> Try again
          </button>
        )}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 24px', border: '1px dashed var(--border2)', borderRadius: 'var(--r-lg)', background: 'var(--bg2)' }}>
      <div style={{ width: 64, height: 64, borderRadius: 'var(--r-sm)', background: 'var(--bg3)', color: 'var(--text3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
        <i className={`ti ${icon}`} style={{ fontSize: 32 }} />
      </div>
      <p style={{ fontSize: 20, fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>{title}</p>
      {subtitle && <p style={{ fontSize: 15, color: 'var(--text2)', marginBottom: '32px', maxWidth: '400px', margin: '0 auto 32px', lineHeight: 1.6 }}>{subtitle}</p>}
      {action}
    </div>
  )
}
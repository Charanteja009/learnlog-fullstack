export function PageLoader() {
  return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:60 }}>
      <div style={{ textAlign:'center' }}>
        <span className="spinner" style={{ width:32, height:32 }} />
        <p style={{ color:'var(--text3)', fontSize:14, marginTop:14 }}>Loading…</p>
      </div>
    </div>
  )
}

export function PageError({ message, onRetry }) {
  return (
    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:60 }}>
      <div style={{ textAlign:'center', maxWidth:360 }}>
        <i className="ti ti-wifi-off" style={{ fontSize:44, color:'var(--text3)', display:'block', marginBottom:14 }} />
        <p style={{ fontSize:16, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>Failed to load</p>
        <p style={{ fontSize:14, color:'var(--text3)', marginBottom:20 }}>{message}</p>
        {onRetry && (
          <button className="btn btn-primary btn-sm" onClick={onRetry}>
            <i className="ti ti-refresh" />Try again
          </button>
        )}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div style={{ textAlign:'center', padding:'70px 20px' }}>
      <i className={`ti ${icon}`} style={{ fontSize:46, color:'var(--text3)', display:'block', marginBottom:14 }} />
      <p style={{ fontSize:17, fontWeight:600, color:'var(--text2)', marginBottom:6 }}>{title}</p>
      {subtitle && <p style={{ fontSize:14, color:'var(--text3)', marginBottom:20 }}>{subtitle}</p>}
      {action}
    </div>
  )
}

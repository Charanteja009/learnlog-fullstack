import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api/index.js'
import { useAuthStore, useThemeStore } from '../store/index.js'

export default function SignupPage() {
  const [name,     setName]     = useState('')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const { setAuth } = useAuthStore()
  const { theme, toggle } = useThemeStore()
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const res = await authAPI.signup({ name, email, password })
      setAuth(res.data.user, res.data.token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div style={{ position:'absolute', top:20, right:20 }}>
        <button onClick={toggle} className="btn btn-sm btn-ghost" style={{ gap:6 }}>
          <i className={`ti ${theme === 'dark' ? 'ti-sun' : 'ti-moon'}`} style={{ fontSize:16 }} />
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
      <div className="auth-card fade-in">
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:52, height:52, borderRadius:14, margin:'0 auto 16px',
            background:'linear-gradient(135deg, var(--accent), var(--accent2))',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <i className="ti ti-book" style={{ fontSize:26, color:'#fff' }} />
          </div>
          <h1 style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.03em', marginBottom:6 }}>
            Create account
          </h1>
          <p style={{ color:'var(--text2)', fontSize:14 }}>
            Start tracking your learning journey
          </p>
        </div>

        {error && (
          <div className="error-banner" style={{ marginBottom:18 }}>
            <i className="ti ti-alert-circle" />{error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="Your name" required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Min. 6 characters" required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width:'100%', justifyContent:'center', marginTop:8, padding:'13px', fontSize:15 }}>
            {loading ? <span className="spinner" style={{ width:18, height:18 }} /> : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:20, fontSize:14, color:'var(--text2)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--accent2)', fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

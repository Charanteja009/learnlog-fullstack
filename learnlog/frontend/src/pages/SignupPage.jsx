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
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ position: 'absolute', top: 24, right: 24 }}>
        <button onClick={toggle} className="btn btn-ghost btn-sm">
          <i className={`ti ${theme === 'dark' ? 'ti-sun' : 'ti-moon'}`} style={{ fontSize: 16 }} />
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </div>
      
      <div className="card fade-in" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: 48, height: 48, borderRadius: 'var(--r-sm)', margin: '0 auto 20px',
            background: 'var(--text)', color: 'var(--bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <i className="ti ti-book" style={{ fontSize: 24 }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 8 }}>
            Create account
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>
            Start tracking your learning journey
          </p>
        </div>

        {error && (
          <div style={{ background: 'var(--redbg)', color: 'var(--red)', padding: '12px', borderRadius: 'var(--r-sm)', fontSize: 13, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="ti ti-alert-circle" style={{ fontSize: 16 }} />{error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="Your name" required />
          </div>
          <div className="form-group">
            <label>Email address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Min. 6 characters" required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}
            style={{ width: '100%', padding: '10px', fontSize: 14, marginTop: '8px' }}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: 14, color: 'var(--text2)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--text)', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
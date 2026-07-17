import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Login() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const submit = async () => {
    if (!email || !password) return setError('Please fill in all fields')
    setLoading(true); setError('')
    try {
      const res = await api.post('/login', { email, password })
      login(res.data.user, res.data.token)
      navigate('/home')
    } catch (err) {
      const e = err.response?.data
      setError(e?.errors?.email?.[0] || e?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="row justify-content-center mt-5">
      <div className="col-md-5">
        <div className="card border-0 shadow-sm" style={{ border: '1px solid #e2e8f0', borderRadius: '16px' }}>
          <div className="card-body p-5">
            <div className="text-center mb-4">
              <h2 className="fw-bold" style={{ color: '#0f172a' }}>AI Mock Interview Simulator</h2>
              <p className="text-muted">Login to Your Account</p>
            </div>
            {error && <div className="alert alert-danger rounded-3">{error}</div>}
            <div className="mb-4">
              <label className="form-label fw-semibold" style={{ color: '#475569' }}>Email Address</label>
              <input className="form-control form-control-lg fs-6" style={{ borderRadius: '8px', border: '1.5px solid #e2e8f0' }} type="email" placeholder="Enter your email"
                value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key==='Enter'&&submit()} />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold" style={{ color: '#475569' }}>Password</label>
              <input className="form-control form-control-lg fs-6" style={{ borderRadius: '8px', border: '1.5px solid #e2e8f0' }} type="password" placeholder="Enter your password"
                value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key==='Enter'&&submit()} />
            </div>
            <button className="btn btn-lg w-100 fw-bold text-white shadow-sm" onClick={submit} disabled={loading}
              style={{ background: '#4f46e5', border: 'none', borderRadius: '8px', padding: '12px' }}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Logging in...</> : 'Login'}
            </button>
            <hr className="my-4" style={{ borderColor: '#e2e8f0' }} />
            <p className="text-center mb-0 text-secondary">Don't have account? <Link to="/register" className="fw-bold text-decoration-none" style={{ color: '#4f46e5' }}>Register here</Link></p>
            <p className="text-center mt-2 mb-0"><Link to="/" className="text-muted text-decoration-none small">← Back to Home</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

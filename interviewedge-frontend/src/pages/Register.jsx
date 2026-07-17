import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async () => {
    if (!form.name || !form.email || !form.password) return setError('Please fill in all fields')
    if (form.password !== form.password_confirmation) return setError('Passwords do not match')
    setLoading(true); setError('')
    try {
      const res = await api.post('/register', form)
      login(res.data.user, res.data.token)
      navigate('/home')
    } catch (err) {
      const e = err.response?.data
      setError(e?.errors?.email?.[0] || e?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="row justify-content-center mt-5">
      <div className="col-md-5">
        <div className="card border-0 shadow-sm" style={{ border: '1px solid #e2e8f0', borderRadius: '16px' }}>
          <div className="card-body p-5">
            <div className="text-center mb-4">
              <h2 className="fw-bold" style={{ color: '#0f172a' }}>Create Account</h2>
              <p className="text-muted">Join AI Mock Interview Simulator today</p>
            </div>
            {error && <div className="alert alert-danger rounded-3">{error}</div>}
            <div className="mb-3">
              <label className="form-label fw-semibold" style={{ color: '#475569' }}>Full Name</label>
              <input className="form-control form-control-lg fs-6" style={{ borderRadius: '8px', border: '1.5px solid #e2e8f0' }} name="name" placeholder="Your full name"
                value={form.name} onChange={handle} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold" style={{ color: '#475569' }}>Email Address</label>
              <input className="form-control form-control-lg fs-6" style={{ borderRadius: '8px', border: '1.5px solid #e2e8f0' }} type="email" name="email" placeholder="your@email.com"
                value={form.email} onChange={handle} />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold" style={{ color: '#475569' }}>Password</label>
              <input className="form-control form-control-lg fs-6" style={{ borderRadius: '8px', border: '1.5px solid #e2e8f0' }} type="password" name="password" placeholder="Min 8 characters"
                value={form.password} onChange={handle} />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold" style={{ color: '#475569' }}>Confirm Password</label>
              <input className="form-control form-control-lg fs-6" style={{ borderRadius: '8px', border: '1.5px solid #e2e8f0' }} type="password" name="password_confirmation" placeholder="Repeat password"
                value={form.password_confirmation} onChange={handle} />
            </div>
            <button className="btn btn-lg w-100 fw-bold text-white shadow-sm" onClick={submit} disabled={loading}
              style={{ background: '#4f46e5', border: 'none', borderRadius: '8px', padding: '12px' }}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Creating...</> : 'Create Account'}
            </button>
            <hr className="my-4" style={{ borderColor: '#e2e8f0' }} />
            <p className="text-center mb-0 text-secondary">Already have account? <Link to="/login" className="fw-bold text-decoration-none" style={{ color: '#4f46e5' }}>Login here</Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}

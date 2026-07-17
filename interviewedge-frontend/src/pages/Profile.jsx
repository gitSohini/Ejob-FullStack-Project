import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', password: '', password_confirmation: '' })
  const [success, setSuccess] = useState('')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const update = async () => {
    if (!form.name) return setError('Name cannot be empty')
    if (form.password && form.password !== form.password_confirmation) return setError('Passwords do not match')
    setLoading(true); setSuccess(''); setError('')
    try {
      await api.put('/profile', form)
      setSuccess('Profile updated successfully!')
      setForm({ ...form, password: '', password_confirmation: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="row justify-content-center mt-4">
      <div className="col-md-6">
        <div className="card shadow border-0" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <div className="card-header py-3 text-white"
            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <h5 className="mb-0 fw-bold">👤 My Profile</h5>
          </div>
          <div className="card-body p-4">
            <div className="mb-4 p-3 rounded" style={{ background: '#f8f9fa' }}>
              <small className="text-muted d-block mb-1">Email (cannot be changed)</small>
              <strong>{user?.email}</strong>
            </div>
            {success && <div className="alert alert-success">{success}</div>}
            {error   && <div className="alert alert-danger">{error}</div>}
            <div className="mb-3">
              <label className="form-label fw-semibold">Full Name</label>
              <input className="form-control" name="name" placeholder="Your name"
                value={form.name} onChange={handle} style={{ borderRadius: '8px' }} />
            </div>
            <hr />
            <p className="text-muted small mb-3">Leave password empty if you don't want to change it.</p>
            <div className="mb-3">
              <label className="form-label fw-semibold">New Password</label>
              <input className="form-control" type="password" name="password" placeholder="Min 8 characters"
                value={form.password} onChange={handle} style={{ borderRadius: '8px' }} />
            </div>
            <div className="mb-4">
              <label className="form-label fw-semibold">Confirm New Password</label>
              <input className="form-control" type="password" name="password_confirmation" placeholder="Repeat new password"
                value={form.password_confirmation} onChange={handle} style={{ borderRadius: '8px' }} />
            </div>
            <button className="btn w-100 fw-bold text-white" onClick={update} disabled={loading}
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '8px', padding: '12px' }}>
              {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Updating...</> : 'Update Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

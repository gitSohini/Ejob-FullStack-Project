import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const PLAN_BADGE = {
  free:       { label: 'Free',          bg: '#f1f5f9', color: '#64748b' },
  pro:        { label: '⚡ Pro',         bg: '#eef2ff', color: '#4f46e5' },
  enterprise: { label: '🏢 Enterprise', bg: '#fef3c7', color: '#92400e' },
}

export default function Navbar() {
  const { isLoggedIn, user, logout, isAdmin, currentPlan } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try { await api.post('/logout') } catch {}
    logout()
    navigate('/')
  }

  const planBadge = PLAN_BADGE[currentPlan] || PLAN_BADGE.free

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom"
      style={{ borderBottom: '1px solid #e2e8f0', padding: '12px 24px' }}>
      <div className="container-fluid px-0">
        <Link className="navbar-brand fw-bold fs-5 d-flex align-items-center" to="/" style={{ color: '#0f172a' }}>
          <span style={{ fontSize: '1.25rem', marginRight: '6px' }}>💬</span> AI Mock Interview Simulator
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          {isLoggedIn ? (
            <div className="ms-auto d-flex gap-3 align-items-center">
              <Link className="nav-link fw-semibold" style={{ color: '#475569' }} to="/home">Home</Link>
              <Link className="nav-link fw-semibold" style={{ color: '#475569' }} to="/study-guide">📚 Study Guide</Link>
              <Link className="nav-link fw-semibold" style={{ color: '#475569' }} to="/resume">📄 Resume</Link>
              <Link className="nav-link fw-semibold" style={{ color: '#475569' }} to="/history">History</Link>
              <Link className="nav-link fw-semibold" style={{ color: '#475569' }} to="/plans">Plans</Link>
              <Link className="nav-link fw-semibold" style={{ color: '#475569' }} to="/profile">Profile</Link>

              {/* Live plan badge */}
              <Link to="/plans" style={{
                background:     planBadge.bg,
                color:          planBadge.color,
                fontSize:       12,
                fontWeight:     800,
                padding:        '4px 12px',
                borderRadius:   20,
                textDecoration: 'none',
                border:         `1px solid ${planBadge.color}30`,
                whiteSpace:     'nowrap',
              }}>
                {planBadge.label}
              </Link>

              {isAdmin && (
                <Link to="/admin" className="nav-link" style={{
                  background: '#fef3c7', color: '#92400e', fontWeight: 700,
                  borderRadius: 8, padding: '4px 12px', border: '1px solid #fde68a',
                }}>
                  🛡️ Admin
                </Link>
              )}
              <span className="text-secondary small">Hi, <strong>{user?.name}</strong></span>
              <button className="btn btn-outline-dark btn-sm fw-semibold" style={{ borderRadius: '6px' }} onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="ms-auto d-flex gap-2">
              <Link to="/login" className="btn btn-outline-secondary btn-sm fw-semibold" style={{ borderRadius: '6px' }}>Login</Link>
              <Link to="/register" className="btn btn-dark btn-sm fw-semibold" style={{ borderRadius: '6px', background: '#0f172a' }}>Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

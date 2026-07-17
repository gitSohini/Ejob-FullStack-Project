import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const JOB_ROLES = [
  { id: 'frontend',   name: 'Frontend Developer',  icon: '💻', color: '#4f46e5', description: 'React, Vue, Angular & more' },
  { id: 'backend',    name: 'Backend Developer',    icon: '⚙️', color: '#0891b2', description: 'PHP, Node, Python & more' },
  { id: 'fullstack',  name: 'Fullstack Developer',  icon: '🔗', color: '#7c3aed', description: 'Full spectrum development' },
  { id: 'hr',         name: 'HR Round',             icon: '👔', color: '#ea580c', description: 'Behavioral & communication' },
]

export default function Home() {
  const [selectedRole, setSelectedRole] = useState(null)
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState('')
  const [usage,        setUsage]        = useState(null)
  const { user, currentPlan } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/plans/usage')
      .then(res => setUsage(res.data))
      .catch(() => {})
  }, [])

  const startInterview = () => {
    if (!selectedRole) return
    if (usage?.limit_reached) {
      setError(`You have used all ${usage.limit} interviews for this month on the Free plan. Upgrade to Pro for unlimited interviews.`)
      return
    }
    localStorage.setItem('selected_role', selectedRole.name)
    navigate('/interview')
  }

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      <div className="container py-5">

        {/* Top bar */}
        <div className="d-flex flex-wrap align-items-center justify-content-between mb-4">
          <div>
            <h4 className="fw-bold mb-1" style={{ color: '#0f172a' }}>Welcome back, {user?.name} 👋</h4>
            <p className="text-muted mb-0">Pick a role and start your mock interview.</p>
          </div>
          <span className="badge px-3 py-2 rounded-pill mt-2 mt-md-0"
            style={{ background: '#eef2ff', color: '#4f46e5', fontWeight: 600, fontSize: '0.8rem' }}>
            ⚡ Powered by Gemini AI
          </span>
        </div>

        {/* Plan usage bar */}
        {usage && (
          <div style={{
            background: usage.limit_reached ? '#fff1f2' : '#fff',
            border: `1px solid ${usage.limit_reached ? '#fecaca' : '#e2e8f0'}`,
            borderRadius: 12, padding: '14px 18px', marginBottom: 20,
            display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
          }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>
                  {usage.limit === -1
                    ? `✅ Unlimited interviews (${usage.plan.charAt(0).toUpperCase() + usage.plan.slice(1)} Plan)`
                    : `Interviews this month: ${usage.used} / ${usage.limit}`}
                </span>
                {usage.limit !== -1 && (
                  <span style={{ fontSize: 12, color: usage.limit_reached ? '#ef4444' : '#64748b', fontWeight: 600 }}>
                    {usage.limit_reached ? '⚠️ Limit reached' : `${usage.remaining} remaining`}
                  </span>
                )}
              </div>
              {usage.limit !== -1 && (
                <div style={{ height: 6, background: '#f1f5f9', borderRadius: 10 }}>
                  <div style={{
                    height: '100%', borderRadius: 10,
                    width: `${Math.min(100, (usage.used / usage.limit) * 100)}%`,
                    background: usage.limit_reached ? '#ef4444' : '#4f46e5',
                    transition: 'width 0.4s',
                  }} />
                </div>
              )}
            </div>
            {usage.limit_reached && (
              <Link to="/plans" style={{
                background: '#4f46e5', color: '#fff', padding: '8px 16px',
                borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap',
              }}>
                Upgrade to Pro →
              </Link>
            )}
            {!usage.limit_reached && usage.limit !== -1 && (
              <Link to="/plans" style={{ fontSize: 12, color: '#4f46e5', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>
                Upgrade for unlimited
              </Link>
            )}
          </div>
        )}

        {error && <div className="alert alert-danger text-center rounded-3">{error}</div>}

        {/* Study Guide banner */}
        <div className="d-flex align-items-center justify-content-between p-3 rounded-3 mb-4"
          style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
          <div className="d-flex align-items-center gap-2">
            <span style={{ fontSize: 22 }}>📚</span>
            <div>
              <div className="fw-bold" style={{ color: '#92400e', fontSize: '0.9rem' }}>New to interviews?</div>
              <div className="small" style={{ color: '#b45309' }}>Study role-specific questions and tips before you start</div>
            </div>
          </div>
          <Link to="/study-guide" className="btn btn-sm fw-bold"
            style={{ background: '#f59e0b', color: '#fff', borderRadius: 8, whiteSpace: 'nowrap' }}>
            Open Study Guide →
          </Link>
        </div>

        {/* Stats / overview strip */}
        <div className="row g-3 mb-4">
          {[
            { label: 'Session length', value: '5 Questions', icon: '📝' },
            { label: 'Feedback', value: 'Instant AI scoring', icon: '⚡' },
            { label: 'Report', value: 'Weak area analysis', icon: '📊' },
          ].map((s, i) => (
            <div key={i} className="col-md-4">
              <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-white"
                style={{ border: '1px solid #e2e8f0' }}>
                <div className="d-flex align-items-center justify-content-center rounded-2"
                  style={{ width: '40px', height: '40px', fontSize: '1.2rem', background: '#f1f5f9' }}>
                  {s.icon}
                </div>
                <div>
                  <div className="small text-muted">{s.label}</div>
                  <div className="fw-bold" style={{ color: '#0f172a', fontSize: '0.95rem' }}>{s.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main card */}
        <div className="bg-white rounded-4 p-4 p-md-5" style={{ border: '1px solid #e2e8f0' }}>
          <div className="d-flex align-items-center justify-content-between mb-1">
            <h5 className="fw-bold mb-0" style={{ color: '#0f172a' }}>Choose your interview role</h5>
            <span className="small text-muted">Step 1 of 2</span>
          </div>
          <p className="text-muted mb-4">Select the track you want to practice for.</p>

          <div className="row g-3 mb-4">
            {JOB_ROLES.map(role => {
              const active = selectedRole?.id === role.id
              return (
                <div key={role.id} className="col-sm-6 col-lg-3">
                  <div
                    onClick={() => setSelectedRole(role)}
                    role="button"
                    className="h-100 p-3 rounded-3 text-center position-relative"
                    style={{
                      background: active ? '#f5f3ff' : '#f8fafc',
                      border: active ? `2px solid ${role.color}` : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}>
                    <div className="d-inline-flex align-items-center justify-content-center rounded-3 mb-2"
                      style={{ width: '46px', height: '46px', fontSize: '1.3rem', background: `${role.color}1a` }}>
                      {role.icon}
                    </div>
                    <div className="fw-semibold" style={{ color: '#0f172a', fontSize: '0.95rem' }}>{role.name}</div>
                    <div className="small text-muted">{role.description}</div>
                    {active && (
                      <span className="position-absolute top-0 end-0 m-2 d-inline-flex align-items-center justify-content-center rounded-circle text-white"
                        style={{ width: '20px', height: '20px', fontSize: '0.7rem', background: role.color }}>✓</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <button className="btn btn-lg w-100 fw-bold text-white border-0"
            style={{
              background: selectedRole ? selectedRole.color : '#cbd5e1',
              borderRadius: '10px',
              padding: '0.75rem',
              cursor: selectedRole ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease',
            }}
            onClick={startInterview} disabled={!selectedRole || loading}>
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2"></span>Generating Questions...</>
            ) : selectedRole ? <>Start Interview →</> : <>Select a role to continue</>}
          </button>
        </div>

        {/* Features */}
        <div className="row g-3 mt-4">
          {[
            { icon: '🎯', title: 'Real Questions', desc: 'AI generates role-specific interview questions' },
            { icon: '🤖', title: 'AI Feedback',    desc: 'Instant evaluation with confidence scores' },
            { icon: '📊', title: 'Weak Area Report', desc: 'Know exactly what to improve after each session' },
          ].map((f, i) => (
            <div key={i} className="col-md-4">
              <div className="h-100 p-3 rounded-3 bg-white" style={{ border: '1px solid #e2e8f0' }}>
                <div className="fs-4 mb-2">{f.icon}</div>
                <div className="fw-semibold" style={{ color: '#0f172a' }}>{f.title}</div>
                <div className="small text-muted">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
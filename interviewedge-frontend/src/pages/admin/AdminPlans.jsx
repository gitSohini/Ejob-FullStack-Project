import { useState, useEffect } from 'react'
import api from '../../api/axios'

const PLAN_COLORS = { free: '#64748b', pro: '#7c3aed', enterprise: '#f59e0b' }
const PLAN_BG     = { free: '#f1f5f9', pro: '#ede9fe', enterprise: '#fef3c7' }

export default function AdminPlans() {
  const [users, setUsers]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [toast, setToast]       = useState(null)
  const [changing, setChanging] = useState(null)
  const [search, setSearch]     = useState('')

  useEffect(() => {
    api.get('/admin/users')
      .then(res => { setUsers(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const changePlan = async (userId, newPlan) => {
    setChanging(userId + newPlan)
    try {
      await api.patch(`/admin/users/${userId}/plan`, { plan: newPlan })
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, plan: newPlan } : u))
      showToast(`✅ Plan updated to ${newPlan}`)
    } catch {
      showToast('❌ Failed to update plan')
    }
    setChanging(null)
  }

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const breakdown = {
    free:       users.filter(u => u.plan === 'free').length,
    pro:        users.filter(u => u.plan === 'pro').length,
    enterprise: users.filter(u => u.plan === 'enterprise').length,
  }

  const MRR = (breakdown.pro * 9.99) + (breakdown.enterprise * 29.99)

  return (
    <div style={s.page}>
      {toast && <div style={s.toast}>{toast}</div>}

      <div style={s.header}>
        <div>
          <h2 style={s.title}>Subscription Management</h2>
          <p style={s.sub}>View and manage user plan assignments</p>
        </div>
        <div style={s.mrrBadge}>💰 MRR: <strong>${MRR.toFixed(2)}</strong></div>
      </div>

      {/* Breakdown cards */}
      <div style={s.breakdownGrid}>
        {[
          { label: 'Free Users',        count: breakdown.free,       icon: '🌱', color: '#64748b', bg: '#f1f5f9' },
          { label: 'Pro Subscribers',   count: breakdown.pro,        icon: '⚡', color: '#7c3aed', bg: '#ede9fe' },
          { label: 'Enterprise Clients',count: breakdown.enterprise, icon: '🏢', color: '#f59e0b', bg: '#fef3c7' },
        ].map((b, i) => (
          <div key={i} style={{ ...s.bdCard, border: `1.5px solid ${b.color}22` }}>
            <div style={{ ...s.bdIcon, background: b.bg }}>
              <span style={{ fontSize: 22 }}>{b.icon}</span>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 900, color: b.color }}>{b.count}</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>{b.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input
          style={s.searchInput}
          placeholder="🔍  Search user by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr style={s.thead}>
              <th style={s.th}>User</th>
              <th style={s.th}>Current Plan</th>
              <th style={s.th}>Sessions</th>
              <th style={s.th}>Status</th>
              <th style={{ ...s.th, textAlign: 'center' }}>Change Plan</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40 }}>
                <div className="spinner-border spinner-border-sm" style={{ color: '#7c3aed' }}></div>
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 14 }}>No users found.</td></tr>
            ) : filtered.map((u, i) => (
              <tr key={u.id} style={{ ...s.row, background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                <td style={s.td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={s.avatar}>
                      {u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td style={s.td}>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20, background: PLAN_BG[u.plan] || '#f1f5f9', color: PLAN_COLORS[u.plan] || '#64748b' }}>
                    {u.plan?.charAt(0).toUpperCase() + u.plan?.slice(1)}
                  </span>
                </td>
                <td style={{ ...s.td, fontSize: 14, color: '#475569', fontWeight: 600 }}>{u.sessions}</td>
                <td style={s.td}>
                  <span style={{
                    fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 20,
                    background: u.status === 'active' ? '#d1fae5' : '#fee2e2',
                    color:      u.status === 'active' ? '#065f46'  : '#991b1b',
                  }}>
                    {u.status === 'active' ? '● Active' : '● Disabled'}
                  </span>
                </td>
                <td style={{ ...s.td, textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                    {['free', 'pro', 'enterprise'].map(plan => (
                      <button
                        key={plan}
                        disabled={u.plan === plan || changing === u.id + plan}
                        onClick={() => changePlan(u.id, plan)}
                        style={{
                          padding: '5px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                          cursor: u.plan === plan ? 'default' : 'pointer',
                          background: u.plan === plan ? PLAN_BG[plan] : '#fff',
                          color: u.plan === plan ? PLAN_COLORS[plan] : '#475569',
                          border: `1.5px solid ${u.plan === plan ? PLAN_COLORS[plan] + '60' : '#e2e8f0'}`,
                          opacity: changing === u.id + plan ? 0.6 : 1,
                        }}>
                        {changing === u.id + plan ? '…' : plan.charAt(0).toUpperCase() + plan.slice(1)}
                      </button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={s.footer}>Showing {filtered.length} of {users.length} users</div>
    </div>
  )
}

const s = {
  page:          { padding: '8px 0 40px', position: 'relative' },
  toast:         { position: 'fixed', top: 20, right: 20, background: '#1e293b', color: '#fff', padding: '12px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600, zIndex: 9999, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' },
  header:        { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  title:         { fontSize: 24, fontWeight: 800, color: '#1e293b', margin: 0 },
  sub:           { fontSize: 13, color: '#94a3b8', margin: '4px 0 0' },
  mrrBadge:      { background: '#fef3c7', color: '#92400e', padding: '10px 18px', borderRadius: 12, fontSize: 14 },
  breakdownGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 24 },
  bdCard:        { background: '#fff', borderRadius: 16, padding: '20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 8px rgba(0,0,0,0.05)' },
  bdIcon:        { width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  searchInput:   { width: '100%', padding: '10px 16px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', background: '#fff', boxSizing: 'border-box' },
  tableWrap:     { background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' },
  table:         { width: '100%', borderCollapse: 'collapse' },
  thead:         { background: '#f8fafc' },
  th:            { padding: '14px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.6, borderBottom: '1px solid #f1f5f9' },
  row:           { transition: 'background 0.15s' },
  td:            { padding: '14px 16px', borderBottom: '1px solid #f8fafc', verticalAlign: 'middle' },
  avatar:        { width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  footer:        { textAlign: 'right', fontSize: 12, color: '#94a3b8', marginTop: 12, paddingRight: 4 },
}

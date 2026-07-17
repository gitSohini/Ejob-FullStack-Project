import { useState, useEffect } from 'react'
import api from '../../api/axios'

const PLAN_COLORS = { free: '#64748b', pro: '#7c3aed', enterprise: '#f59e0b' }
const PLAN_BG     = { free: '#f1f5f9', pro: '#ede9fe', enterprise: '#fef3c7' }

export default function AdminUsers() {
  const [users, setUsers]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [search, setSearch]         = useState('')
  const [planFilter, setPlanFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [confirmId, setConfirmId]   = useState(null)
  const [toast, setToast]           = useState(null)
  const [toggling, setToggling]     = useState(null)

  const fetchUsers = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (search)                    params.set('search', search)
    if (planFilter   !== 'all')    params.set('plan', planFilter)
    if (statusFilter !== 'all')    params.set('status', statusFilter)

    api.get(`/admin/users?${params.toString()}`)
      .then(res => { setUsers(res.data); setLoading(false) })
      .catch(() => { setError('Failed to load users.'); setLoading(false) })
  }

  useEffect(() => { fetchUsers() }, [search, planFilter, statusFilter])

  const toggleStatus = async (id) => {
    setToggling(id)
    try {
      const res = await api.patch(`/admin/users/${id}/toggle-status`)
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: res.data.status } : u))
      showToast(res.data.status === 'active'
        ? `✅ User has been enabled`
        : `🚫 User has been disabled`)
    } catch {
      showToast('❌ Failed to update user status')
    }
    setToggling(null)
    setConfirmId(null)
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const counts = {
    all:      users.length,
    active:   users.filter(u => u.status === 'active').length,
    disabled: users.filter(u => u.status === 'disabled').length,
  }

  const confirmUser = confirmId ? users.find(u => u.id === confirmId) : null

  return (
    <div style={s.page}>
      {/* Toast */}
      {toast && <div style={s.toast}>{toast}</div>}

      {/* Confirm Modal */}
      {confirmUser && (
        <div style={s.modalOverlay}>
          <div style={s.modal}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>
              {confirmUser.status === 'active' ? '🚫' : '✅'}
            </div>
            <h5 style={{ margin: '0 0 8px', color: '#1e293b' }}>
              {confirmUser.status === 'active' ? 'Disable Account?' : 'Enable Account?'}
            </h5>
            <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 24px' }}>
              {confirmUser.status === 'active'
                ? `${confirmUser.name} will lose access immediately.`
                : `${confirmUser.name} will regain full access.`}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => setConfirmId(null)} style={s.cancelBtn}>Cancel</button>
              <button
                disabled={toggling === confirmUser.id}
                onClick={() => toggleStatus(confirmUser.id)}
                style={{ ...s.confirmBtn, background: confirmUser.status === 'active' ? '#ef4444' : '#10b981' }}>
                {toggling === confirmUser.id ? 'Updating…' : confirmUser.status === 'active' ? 'Yes, Disable' : 'Yes, Enable'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={s.header}>
        <div>
          <h2 style={s.title}>User Management</h2>
          <p style={s.sub}>{counts.all} users · {counts.active} active · {counts.disabled} disabled</p>
        </div>
      </div>

      {/* Status pills */}
      <div style={s.pillRow}>
        {[
          { label: 'All Users', val: counts.all,      key: 'all',      color: '#4f46e5' },
          { label: 'Active',    val: counts.active,   key: 'active',   color: '#10b981' },
          { label: 'Disabled',  val: counts.disabled, key: 'disabled', color: '#ef4444' },
        ].map(p => (
          <button key={p.key}
            onClick={() => setStatusFilter(prev => prev === p.key ? 'all' : p.key)}
            style={{
              ...s.pill,
              background: statusFilter === p.key ? p.color : '#fff',
              color: statusFilter === p.key ? '#fff' : '#475569',
              border: `1.5px solid ${statusFilter === p.key ? p.color : '#e2e8f0'}`,
            }}>
            {p.label} <span style={{ marginLeft: 6, fontWeight: 800 }}>{p.val}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={s.filters}>
        <input
          style={s.searchInput}
          placeholder="🔍  Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select style={s.select} value={planFilter} onChange={e => setPlanFilter(e.target.value)}>
          <option value="all">All Plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </div>

      {error && <div style={{ color: '#ef4444', marginBottom: 16, fontSize: 14 }}>{error}</div>}

      {/* Table */}
      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr style={s.thead}>
              <th style={s.th}>User</th>
              <th style={s.th}>Plan</th>
              <th style={s.th}>Sessions</th>
              <th style={s.th}>Avg Score</th>
              <th style={s.th}>Joined</th>
              <th style={s.th}>Status</th>
              <th style={{ ...s.th, textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px' }}>
                  <div className="spinner-border spinner-border-sm" style={{ color: '#7c3aed' }}></div>
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontSize: 14 }}>
                  No users found.
                </td>
              </tr>
            ) : users.map((u, i) => (
              <tr key={u.id} style={{ ...s.row, background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                <td style={s.td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ ...s.avatar, background: u.status === 'disabled' ? '#cbd5e1' : 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}>
                      {u.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: u.status === 'disabled' ? '#94a3b8' : '#1e293b' }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td style={s.td}>
                  <span style={{ fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: PLAN_BG[u.plan] || '#f1f5f9', color: PLAN_COLORS[u.plan] || '#64748b' }}>
                    {u.plan?.charAt(0).toUpperCase() + u.plan?.slice(1)}
                  </span>
                </td>
                <td style={{ ...s.td, fontSize: 14, fontWeight: 600, color: '#475569' }}>{u.sessions}</td>
                <td style={s.td}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: u.score >= 80 ? '#10b981' : u.score >= 60 ? '#f59e0b' : '#ef4444' }}>
                    {u.score}%
                  </span>
                </td>
                <td style={{ ...s.td, fontSize: 12, color: '#94a3b8' }}>
                  {new Date(u.joined).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
                <td style={s.td}>
                  <span style={{
                    fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 20,
                    background: u.status === 'active' ? '#d1fae5' : '#fee2e2',
                    color:      u.status === 'active' ? '#065f46'  : '#991b1b',
                  }}>
                    {u.status === 'active' ? '● Active' : '● Disabled'}
                  </span>
                </td>
                <td style={{ ...s.td, textAlign: 'right' }}>
                  <button
                    disabled={toggling === u.id}
                    onClick={() => setConfirmId(u.id)}
                    style={{
                      ...s.toggleBtn,
                      background: u.status === 'active' ? '#fff1f2' : '#f0fdf4',
                      color:      u.status === 'active' ? '#ef4444' : '#10b981',
                      border:     `1.5px solid ${u.status === 'active' ? '#fecaca' : '#bbf7d0'}`,
                    }}>
                    {toggling === u.id ? '…' : u.status === 'active' ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={s.tableFooter}>Showing {users.length} users</div>
    </div>
  )
}

const s = {
  page:        { padding: '8px 0 40px', position: 'relative' },
  toast:       { position: 'fixed', top: 20, right: 20, background: '#1e293b', color: '#fff', padding: '12px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600, zIndex: 9999, boxShadow: '0 8px 24px rgba(0,0,0,0.2)' },
  modalOverlay:{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9000 },
  modal:       { background: '#fff', borderRadius: 20, padding: '36px 40px', maxWidth: 380, width: '90%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' },
  cancelBtn:   { background: '#fff', border: '2px solid #e2e8f0', color: '#475569', padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  confirmBtn:  { border: 'none', color: '#fff', padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  header:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 },
  title:       { fontSize: 24, fontWeight: 800, color: '#1e293b', margin: 0 },
  sub:         { fontSize: 13, color: '#94a3b8', margin: '4px 0 0' },
  pillRow:     { display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
  pill:        { padding: '8px 16px', borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' },
  filters:     { display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' },
  searchInput: { flex: 1, minWidth: 220, padding: '10px 16px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', background: '#fff' },
  select:      { padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, background: '#fff', color: '#475569', cursor: 'pointer' },
  tableWrap:   { background: '#fff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' },
  table:       { width: '100%', borderCollapse: 'collapse' },
  thead:       { background: '#f8fafc' },
  th:          { padding: '14px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.6, borderBottom: '1px solid #f1f5f9' },
  row:         { transition: 'background 0.15s' },
  td:          { padding: '14px 16px', borderBottom: '1px solid #f8fafc', verticalAlign: 'middle' },
  avatar:      { width: 36, height: 36, borderRadius: 10, color: '#fff', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  toggleBtn:   { padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' },
  tableFooter: { textAlign: 'right', fontSize: 12, color: '#94a3b8', marginTop: 12, paddingRight: 4 },
}

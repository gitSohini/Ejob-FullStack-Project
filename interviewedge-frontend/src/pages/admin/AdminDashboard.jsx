import { useEffect, useState } from 'react'
import api from '../../api/axios'

export default function AdminDashboard() {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => { setStats(res.data); setLoading(false) })
      .catch(() => { setError('Failed to load dashboard stats.'); setLoading(false) })
  }, [])

  if (loading) return (
    <div style={s.center}>
      <div className="spinner-border" style={{ color: '#4f46e5' }}></div>
      <p style={{ marginTop: 12, color: '#64748b' }}>Loading dashboard…</p>
    </div>
  )

  if (error) return <div style={s.center}><p style={{ color: '#ef4444' }}>{error}</p></div>

  const statCards = [
    { label: 'Total Users',       value: stats.total_users,     icon: '👥', color: '#4f46e5' },
    { label: 'Active Users',      value: stats.active_users,    icon: '✅', color: '#10b981' },
    { label: 'Interviews Today',  value: stats.today_sessions,  icon: '🎤', color: '#7c3aed' },
    { label: 'Paid Subscribers',  value: stats.pro_subscribers, icon: '⭐', color: '#f59e0b' },
  ]

  const topRoles  = stats.top_roles      || []
  const maxCount  = Math.max(...topRoles.map(r => r.count), 1)
  const activity  = stats.recent_activity || []

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h2 style={s.title}>Dashboard Overview</h2>
          <p style={s.sub}>{stats.total_sessions} total sessions across all users</p>
        </div>
        <div style={s.dateBadge}>📅 {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</div>
      </div>

      {/* Stat cards */}
      <div style={s.statsGrid}>
        {statCards.map((st, i) => (
          <div key={i} style={s.statCard}>
            <div style={{ ...s.statIcon, background: st.color + '15' }}>
              <span style={{ fontSize: 22 }}>{st.icon}</span>
            </div>
            <div>
              <div style={s.statValue}>{st.value}</div>
              <div style={s.statLabel}>{st.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={s.twoCol}>
        {/* Recent Activity */}
        <div style={s.card}>
          <h5 style={s.cardTitle}>Recent Activity</h5>
          {activity.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 14 }}>No activity yet.</p>
          ) : (
            <div style={s.activityList}>
              {activity.map((a, i) => (
                <div key={i} style={s.activityRow}>
                  <div style={s.avatar}>
                    {a.user.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={s.activityUser}>{a.user}</div>
                    <div style={s.activityAction}>{a.action}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {a.score && <div style={s.scoreBadge}>{a.score}</div>}
                    <div style={s.timeText}>
                      {new Date(a.time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Popular Roles */}
        <div style={s.card}>
          <h5 style={s.cardTitle}>Popular Interview Roles</h5>
          {topRoles.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 14 }}>No sessions yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 8 }}>
              {topRoles.map((r, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{r.role}</span>
                    <span style={{ fontSize: 13, color: '#64748b' }}>{r.count} sessions</span>
                  </div>
                  <div style={{ height: 8, background: '#f1f5f9', borderRadius: 8 }}>
                    <div style={{ height: '100%', width: `${Math.round((r.count / maxCount) * 100)}%`, borderRadius: 8, background: '#4f46e5' }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Plan breakdown */}
          <div style={s.quickStats}>
            <div style={s.quickStat}>
              <span style={s.qsVal}>{stats.plan_breakdown?.free ?? 0}</span>
              <span style={s.qsLabel}>Free</span>
            </div>
            <div style={s.qsDivider} />
            <div style={s.quickStat}>
              <span style={s.qsVal}>{stats.plan_breakdown?.pro ?? 0}</span>
              <span style={s.qsLabel}>Pro</span>
            </div>
            <div style={s.qsDivider} />
            <div style={s.quickStat}>
              <span style={s.qsVal}>{stats.plan_breakdown?.enterprise ?? 0}</span>
              <span style={s.qsLabel}>Enterprise</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const s = {
  page:         { padding: '8px 0 40px' },
  center:       { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: 12 },
  header:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12 },
  title:        { fontSize: 24, fontWeight: 800, color: '#1e293b', margin: 0 },
  sub:          { fontSize: 13, color: '#94a3b8', margin: '4px 0 0' },
  dateBadge:    { background: '#f1f5f9', color: '#475569', padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 700 },
  statsGrid:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16, marginBottom: 24 },
  statCard:     { background: '#fff', borderRadius: 16, padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  statIcon:     { width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue:    { fontSize: 26, fontWeight: 800, color: '#1e293b', lineHeight: 1.1 },
  statLabel:    { fontSize: 13, color: '#64748b', marginTop: 2 },
  twoCol:       { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  card:         { background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  cardTitle:    { fontSize: 16, fontWeight: 700, color: '#1e293b', margin: '0 0 16px' },
  activityList: { display: 'flex', flexDirection: 'column', gap: 14 },
  activityRow:  { display: 'flex', alignItems: 'center', gap: 12 },
  avatar:       { width: 38, height: 38, borderRadius: 10, background: '#4f46e5', color: '#fff', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  activityUser: { fontSize: 13, fontWeight: 700, color: '#1e293b' },
  activityAction:{ fontSize: 12, color: '#64748b', marginTop: 1 },
  scoreBadge:   { fontSize: 11, fontWeight: 700, background: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: 8, display: 'inline-block', marginBottom: 2 },
  timeText:     { fontSize: 11, color: '#94a3b8' },
  quickStats:   { display: 'flex', marginTop: 28, paddingTop: 20, borderTop: '1px solid #f1f5f9', justifyContent: 'space-around' },
  quickStat:    { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  qsVal:        { fontSize: 22, fontWeight: 800, color: '#1e293b' },
  qsLabel:      { fontSize: 12, color: '#94a3b8', fontWeight: 500 },
  qsDivider:    { width: 1, background: '#f1f5f9' },
}

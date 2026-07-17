import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

export default function History() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/interview/history')
      .then(res => { setSessions(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const del = async (id) => {
    if (!confirm('Delete this session?')) return
    try {
      await api.delete(`/sessions/${id}`)
      setSessions(sessions.filter(s => s.session_id !== id))
    } catch { alert('Failed to delete.') }
  }

  const gradeColor = g =>
    g === 'Excellent' ? '#10b981' : g === 'Good' ? '#3b82f6' : g === 'Average' ? '#f59e0b' : '#ef4444'

  if (loading) return (
    <div style={styles.center}>
      <div className="spinner-border" style={{ color: '#4f46e5' }}></div>
      <p style={{ marginTop: 12, color: '#64748b' }}>Loading history…</p>
    </div>
  )

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.topRow}>
          <div>
            <h2 style={styles.heading}>Interview History</h2>
            <p style={styles.sub}>{sessions.length} session{sessions.length !== 1 ? 's' : ''} completed</p>
          </div>
          <Link to="/home" style={styles.newBtn}>+ New Interview</Link>
        </div>

        {sessions.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>📭</div>
            <h4 style={{ color: '#1e293b', marginBottom: 8 }}>No sessions yet</h4>
            <p style={{ color: '#94a3b8', marginBottom: 20 }}>Start your first mock interview to see results here.</p>
            <Link to="/home" style={styles.newBtn}>Start Interview →</Link>
          </div>
        ) : (
          <div style={styles.list}>
            {sessions.map(s => {
              const c = gradeColor(s.grade)
              return (
                <div key={s.session_id} style={styles.card}>
                  <div style={styles.cardLeft}>
                    <div style={{ ...styles.scoreDot, background: c + '20', border: `2px solid ${c}` }}>
                      <span style={{ fontSize: 18, fontWeight: 800, color: c }}>{s.average_score}</span>
                      <span style={{ fontSize: 10, color: c, fontWeight: 700 }}>%</span>
                    </div>
                    <div>
                      <div style={styles.roleText}>{s.role}</div>
                      <div style={styles.metaRow}>
                        <span style={{ ...styles.gradePill, background: c + '15', color: c, border: `1px solid ${c}` }}>
                          {s.grade}
                        </span>
                        <span style={styles.dateText}>
                          {new Date(s.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span style={styles.dateText}>· {s.total_sections} sections</span>
                      </div>
                    </div>
                  </div>
                  <div style={styles.cardRight}>
                    <Link to={`/result/${s.session_id}`} style={styles.viewBtn}>View Result</Link>
                    <button onClick={() => del(s.session_id)} style={styles.delBtn}>Delete</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f8fafc', padding: '24px 16px 60px' },
  container: { maxWidth: 760, margin: '0 auto' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12 },
  heading: { fontSize: 26, fontWeight: 800, color: '#1e293b', margin: 0 },
  sub: { color: '#94a3b8', fontSize: 14, margin: '4px 0 0' },
  newBtn: { background: '#4f46e5', color: '#fff', padding: '10px 20px', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 700 },
  empty: { background: '#fff', borderRadius: 20, padding: '60px 32px', textAlign: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { background: '#fff', borderRadius: 16, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', flexWrap: 'wrap', gap: 16 },
  cardLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  scoreDot: { borderRadius: 12, width: 60, height: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  roleText: { fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 6 },
  metaRow: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  gradePill: { fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20 },
  dateText: { fontSize: 12, color: '#94a3b8' },
  cardRight: { display: 'flex', gap: 8 },
  viewBtn: { background: '#0f172a', color: '#fff', padding: '8px 16px', borderRadius: 6, textDecoration: 'none', fontSize: 13, fontWeight: 700 },
  delBtn: { background: 'none', border: '1px solid #fecaca', color: '#ef4444', padding: '8px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: 'pointer' },
}

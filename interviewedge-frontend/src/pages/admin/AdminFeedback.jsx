import { useEffect, useState } from 'react'
import api from '../../api/axios'

export default function AdminFeedback() {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(false)

  useEffect(() => {
    api.get('/admin/feedback')
      .then(res => { setFeedback(res.data); setLoading(false) })
      .catch(() => { setError(true); setLoading(false) })
  }, [])

  const avgRating = feedback.length
    ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
    : null

  if (loading) return <p style={{ color: '#64748b' }}>Loading feedback…</p>
  if (error) return <p style={{ color: '#ef4444' }}>Couldn't load feedback.</p>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0 }}>User Interview Feedback</h2>
        {avgRating && (
          <div style={s.avgBadge}>
            ⭐ {avgRating} average · {feedback.length} response{feedback.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {feedback.length === 0 ? (
        <div style={s.empty}>No feedback submitted yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {feedback.map(f => (
            <div key={f.id} style={s.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>{f.user_name}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{f.user_email}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: '#f59e0b', fontSize: 16 }}>
                    {'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}
                  </span>
                  {f.session_id && (
                    <span style={s.sessionTag}>Session #{f.session_id}</span>
                  )}
                </div>
              </div>
              {f.comments && <p style={s.comment}>{f.comments}</p>}
              <div style={s.date}>{new Date(f.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const s = {
  avgBadge: { background: '#fffbeb', color: '#92400e', fontWeight: 700, fontSize: 13, padding: '8px 16px', borderRadius: 10, border: '1px solid #fde68a' },
  empty:    { textAlign: 'center', padding: '48px', color: '#94a3b8', background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9' },
  card:     { background: '#fff', borderRadius: 14, padding: '16px 20px', border: '1px solid #f1f5f9', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' },
  sessionTag: { fontSize: 11, fontWeight: 700, color: '#7c3aed', background: '#f5f3ff', padding: '3px 10px', borderRadius: 20 },
  comment:  { fontSize: 14, color: '#334155', margin: '8px 0', lineHeight: 1.6 },
  date:     { fontSize: 11, color: '#cbd5e1', marginTop: 8 },
}

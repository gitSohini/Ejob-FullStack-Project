import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

export default function Feedback() {
  const location = useLocation()
  const navigate = useNavigate()
  const sessionId = location.state?.sessionId ?? null

  const [rating, setRating]             = useState(0)
  const [hoverRating, setHoverRating]   = useState(0)
  const [comments, setComments]         = useState('')
  const [status, setStatus]             = useState('idle') // idle | submitting | done | error
  const [errorMsg, setErrorMsg]         = useState('')

  const submit = () => {
    if (rating < 1) return
    setStatus('submitting')
    setErrorMsg('')
    api.post('/feedback', { session_id: sessionId, rating, comments })
      .then(() => setStatus('done'))
      .catch(err => {
        const backendMsg = err?.response?.data?.message || err?.response?.data?.errors
          ? JSON.stringify(err.response.data.errors || err.response.data.message)
          : err?.message
        setErrorMsg(backendMsg || 'Unknown error')
        setStatus('error')
      })
  }

  return (
    <div style={s.page}>
      <div style={s.card}>
        {status === 'done' ? (
          <>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <h2 style={s.title}>Thanks for your feedback!</h2>
            <p style={s.subtitle}>It genuinely helps us improve the platform.</p>
            <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/home" style={s.primaryBtn}>Back to Home</Link>
              <Link to="/history" style={s.outlineBtn}>View History</Link>
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 36, marginBottom: 8 }}>💬</div>
            <h2 style={s.title}>How was your interview experience?</h2>
            <p style={s.subtitle}>
              This is about the app itself — not your interview score.
            </p>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', margin: '20px 0' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <span
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  style={{
                    cursor: 'pointer',
                    fontSize: 40,
                    lineHeight: 1,
                    color: (hoverRating || rating) >= star ? '#f59e0b' : '#e2e8f0',
                    transition: 'color 0.15s',
                  }}
                >★</span>
              ))}
            </div>

            <textarea
              value={comments}
              onChange={e => setComments(e.target.value)}
              placeholder="Any comments or suggestions? (optional)"
              rows={4}
              style={s.textarea}
            />

            {status === 'error' && (
              <p style={{ color: '#ef4444', fontSize: 13, margin: '10px 0 0' }}>
                Couldn't submit feedback{errorMsg ? `: ${errorMsg}` : '. Please try again.'}
              </p>
            )}

            <button
              onClick={submit}
              disabled={rating < 1 || status === 'submitting'}
              style={{
                ...s.primaryBtn,
                border: 'none',
                width: '100%',
                marginTop: 18,
                opacity: rating < 1 || status === 'submitting' ? 0.5 : 1,
                cursor: rating < 1 ? 'not-allowed' : 'pointer',
              }}
            >
              {status === 'submitting' ? 'Submitting…' : 'Submit Feedback'}
            </button>

            <button onClick={() => navigate(-1)} style={s.skipBtn}>
              Skip for now
            </button>
          </>
        )}
      </div>
    </div>
  )
}

const s = {
  page:  { minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' },
  card:  { background: '#fff', borderRadius: 20, padding: '36px 32px', maxWidth: 460, width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' },
  title: { fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' },
  subtitle: { fontSize: 14, color: '#64748b', margin: 0 },
  textarea: { width: '100%', border: '1px solid #e2e8f0', borderRadius: 12, padding: '12px 14px', fontSize: 14, fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' },
  primaryBtn: { background: '#4f46e5', color: '#fff', padding: '12px 24px', borderRadius: 10, textDecoration: 'none', fontSize: 14, fontWeight: 700, display: 'inline-block' },
  outlineBtn: { border: '2px solid #e2e8f0', color: '#475569', padding: '10px 22px', borderRadius: 10, textDecoration: 'none', fontSize: 14, fontWeight: 700, background: '#fff' },
  skipBtn: { background: 'none', border: 'none', color: '#94a3b8', fontSize: 13, fontWeight: 600, marginTop: 14, cursor: 'pointer' },
}

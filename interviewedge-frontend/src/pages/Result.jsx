import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

export default function Result() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Experience feedback (how was using the app — separate from AI answer scoring)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comments, setComments] = useState('')
  const [feedbackStatus, setFeedbackStatus] = useState('idle') // idle | submitting | done | error
  const [feedbackErrorMsg, setFeedbackErrorMsg] = useState('')

  useEffect(() => {
    api.get(`/interview/session/${id}`)
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => { setLoading(false) })
  }, [id])

  const submitFeedback = () => {
    if (rating < 1) return
    setFeedbackStatus('submitting')
    setFeedbackErrorMsg('')
    api.post('/feedback', { session_id: Number(id), rating, comments })
      .then(() => setFeedbackStatus('done'))
      .catch(err => {
        const backendMsg = err?.response?.data?.message || err?.response?.data?.errors
          ? JSON.stringify(err.response.data.errors || err.response.data.message)
          : err?.message
        setFeedbackErrorMsg(backendMsg || 'Unknown error')
        setFeedbackStatus('error')
      })
  }

  if (loading) return (
    <div style={styles.center}>
      <div className="spinner-border" style={{ color: '#4f46e5' }}></div>
      <p style={{ marginTop: 12, color: '#64748b' }}>Loading results…</p>
    </div>
  )

  if (!data) return (
    <div style={styles.center}>
      <p>Session not found.</p>
      <Link to="/history" className="btn btn-dark mt-2">View History</Link>
    </div>
  )

  const { session, questions } = data
  const avg = session.questions_answered > 0
    ? Math.round(session.total_score / session.questions_answered) : 0

  const gradeLabel = avg >= 90 ? 'Excellent' : avg >= 70 ? 'Good' : avg >= 50 ? 'Average' : 'Needs Work'
  const gradeColor = avg >= 70 ? '#10b981' : avg >= 50 ? '#f59e0b' : '#ef4444'
  const scoreColor = s => s >= 70 ? '#10b981' : s >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <button onClick={() => navigate('/history')} style={styles.backBtn}>
            ← Back to History
          </button>
          <Link to="/home" style={styles.newBtn}>+ New Interview</Link>
        </div>

        {/* Score Card */}
        <div style={styles.scoreCard}>
          <div style={styles.scoreLeft}>
            <div style={styles.roleTag}>{session.role}</div>
            <h2 style={styles.scoreTitle}>Interview Complete</h2>
            <p style={{ color: '#94a3b8', margin: '4px 0 0' }}>
              {questions.length} sections answered
            </p>
          </div>
          <div style={styles.scoreRight}>
            <div style={{ ...styles.scoreBadge, background: gradeColor + '20', border: `2px solid ${gradeColor}` }}>
              <span style={{ fontSize: 42, fontWeight: 800, color: gradeColor }}>{avg}</span>
              <span style={{ fontSize: 18, color: gradeColor, fontWeight: 600 }}>%</span>
              <div style={{ fontSize: 13, color: gradeColor, fontWeight: 700, marginTop: 2 }}>{gradeLabel}</div>
            </div>
          </div>
        </div>

        {/* Questions */}
        <h3 style={styles.sectionTitle}>Question-by-Question Review</h3>
        {questions.map((q, i) => (
          <div key={q.id} style={styles.qCard}>
            <div style={styles.qHeader}>
              <span style={styles.qLabel}>Q{i + 1} · {q.section}</span>
              {q.score != null && (
                <span style={{ ...styles.scorePill, background: scoreColor(q.score) + '20', color: scoreColor(q.score), border: `1px solid ${scoreColor(q.score)}` }}>
                  {q.score}% · {q.grade}
                </span>
              )}
            </div>
            <p style={styles.qText}>{q.question_text}</p>
            {q.user_answer && (
              <div style={styles.answerBox}>
                <span style={styles.answerLabel}>Your Answer</span>
                <p style={styles.answerText}>{q.user_answer}</p>
              </div>
            )}
            {q.feedback && (
              <div style={styles.feedbackBox}>
                <span style={styles.feedbackLabel}>AI Feedback</span>
                <p style={styles.feedbackText}>{q.feedback}</p>
              </div>
            )}
            {(q.strengths || q.improvements) && (
              <div style={styles.twoCol}>
                {q.strengths && (
                  <div style={styles.strengthBox}>
                    <span style={styles.strengthLabel}>✓ Strengths</span>
                    <p style={styles.tinyText}>{q.strengths}</p>
                  </div>
                )}
                {q.improvements && (
                  <div style={styles.improveBox}>
                    <span style={styles.improveLabel}>→ To Improve</span>
                    <p style={styles.tinyText}>{q.improvements}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {/* App Experience Feedback */}
        <div style={styles.feedbackCard}>
          {feedbackStatus === 'done' ? (
            <p style={{ margin: 0, color: '#10b981', fontWeight: 700 }}>
              🎉 Thanks for your feedback!
            </p>
          ) : (
            <>
              <h3 style={{ ...styles.sectionTitle, marginBottom: 8 }}>How was your experience?</h3>
              <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 14px' }}>
                This is about the app itself, not your interview score.
              </p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{
                      cursor: 'pointer',
                      fontSize: 30,
                      color: (hoverRating || rating) >= star ? '#f59e0b' : '#e2e8f0',
                      lineHeight: 1,
                    }}
                  >★</span>
                ))}
              </div>
              <textarea
                value={comments}
                onChange={e => setComments(e.target.value)}
                placeholder="Any comments or suggestions? (optional)"
                rows={3}
                style={styles.feedbackTextarea}
              />
              {feedbackStatus === 'error' && (
                <p style={{ color: '#ef4444', fontSize: 13, margin: '8px 0 0' }}>
                  Couldn't submit feedback{feedbackErrorMsg ? `: ${feedbackErrorMsg}` : '. Please try again.'}
                </p>
              )}
              <button
                onClick={submitFeedback}
                disabled={rating < 1 || feedbackStatus === 'submitting'}
                style={{
                  ...styles.newBtn,
                  border: 'none',
                  marginTop: 14,
                  opacity: rating < 1 || feedbackStatus === 'submitting' ? 0.5 : 1,
                  cursor: rating < 1 ? 'not-allowed' : 'pointer',
                }}
              >
                {feedbackStatus === 'submitting' ? 'Submitting…' : 'Submit Feedback'}
              </button>
            </>
          )}
        </div>

        <div style={styles.footer}>
          <Link to="/history" style={styles.outlineBtn}>View History</Link>
          <Link to="/home" style={styles.newBtn}>Start New Interview →</Link>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f8fafc', padding: '24px 16px 60px' },
  container: { maxWidth: 760, margin: '0 auto' },
  center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  backBtn: { background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 14, fontWeight: 600, padding: 0 },
  newBtn: { background: '#4f46e5', color: '#fff', padding: '10px 20px', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 700 },
  scoreCard: { background: '#1e293b', borderRadius: 16, padding: '32px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 20 },
  scoreLeft: {},
  roleTag: { display: 'inline-block', background: 'rgba(255,255,255,0.1)', color: '#93c5fd', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20, marginBottom: 12, letterSpacing: 1 },
  scoreTitle: { color: '#fff', fontSize: 28, fontWeight: 800, margin: 0 },
  scoreRight: {},
  scoreBadge: { borderRadius: 16, padding: '20px 28px', textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 16 },
  qCard: { background: '#fff', borderRadius: 16, padding: '24px', marginBottom: 16, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  qHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 },
  qLabel: { fontSize: 12, fontWeight: 700, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: 0.8 },
  scorePill: { fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20 },
  qText: { fontSize: 15, fontWeight: 600, color: '#1e293b', margin: '0 0 14px' },
  answerBox: { background: '#f8fafc', borderRadius: 10, padding: '12px 14px', marginBottom: 10, borderLeft: '3px solid #e2e8f0' },
  answerLabel: { fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 4 },
  answerText: { fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.6 },
  feedbackBox: { background: '#eff6ff', borderRadius: 10, padding: '12px 14px', marginBottom: 10, borderLeft: '3px solid #3b82f6' },
  feedbackLabel: { fontSize: 11, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 4 },
  feedbackText: { fontSize: 13, color: '#1e40af', margin: 0, lineHeight: 1.6 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  strengthBox: { background: '#f0fdf4', borderRadius: 10, padding: '10px 12px', borderLeft: '3px solid #10b981' },
  strengthLabel: { fontSize: 11, fontWeight: 700, color: '#10b981', display: 'block', marginBottom: 4 },
  improveBox: { background: '#fff7ed', borderRadius: 10, padding: '10px 12px', borderLeft: '3px solid #f59e0b' },
  improveLabel: { fontSize: 11, fontWeight: 700, color: '#f59e0b', display: 'block', marginBottom: 4 },
  tinyText: { fontSize: 12, color: '#475569', margin: 0, lineHeight: 1.5 },
  feedbackCard: { background: '#fff', borderRadius: 16, padding: '24px', marginTop: 24, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  feedbackTextarea: { width: '100%', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', fontSize: 14, fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' },
  footer: { display: 'flex', gap: 12, justifyContent: 'center', marginTop: 32, flexWrap: 'wrap' },
  outlineBtn: { border: '2px solid #e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: 10, textDecoration: 'none', fontSize: 14, fontWeight: 700, background: '#fff' },
}

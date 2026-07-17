import { useState } from 'react'
import api from '../api/axios'
import { useNavigate } from 'react-router-dom'

export default function Interview() {
  const navigate  = useNavigate()
  const role      = localStorage.getItem('selected_role') || 'Frontend Developer'

  const [phase,       setPhase]       = useState('start')
  const [session,     setSession]     = useState(null)
  const [question,    setQuestion]    = useState(null)  // { question_id, question_text, section, section_index, question_number }
  const [answer,      setAnswer]      = useState('')
  const [evaluation,  setEvaluation]  = useState(null)
  const [nextQ,       setNextQ]       = useState(null)  // next_question from API
  const [finalResult, setFinalResult] = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')

  const scoreColor = s => s >= 70 ? '#10b981' : s >= 40 ? '#f59e0b' : '#ef4444'

  // ── Start interview ────────────────────────────────────────
  const startInterview = async () => {
    setLoading(true); setError('')
    try {
      const res = await api.post('/interview/start', { role })
      setSession({
        session_id:     res.data.session_id,
        total_sections: res.data.total_sections,
        role,
      })
      setQuestion({
        question_id:     res.data.question_id,
        question_text:   res.data.question_text,
        section:         res.data.section,
        section_index:   res.data.section_index,
        question_number: res.data.question_number,
      })
      setPhase('question')
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to start. Make sure the backend is running.')
    }
    setLoading(false)
  }

  // ── Submit answer ──────────────────────────────────────────
  const submitAnswer = async () => {
    if (!answer.trim()) return
    setLoading(true); setError('')
    try {
      const res = await api.post('/interview/submit', {
        session_id:  session.session_id,
        question_id: question.question_id,
        answer:      answer.trim(),
      })

      setEvaluation(res.data.evaluation)

      if (res.data.is_complete) {
        setFinalResult(res.data.final_result)
        setPhase('done')
      } else {
        // Store next question data properly
        setNextQ({
          question_id:     res.data.next_question.question_id,
          question_text:   res.data.next_question.question_text,
          section:         res.data.next_question.section,
          section_index:   res.data.next_question.section_index,
          question_number: res.data.next_question.question_number,
        })
        setPhase('feedback')
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Submission failed. Please try again.')
    }
    setLoading(false)
  }

  // ── Move to next question ──────────────────────────────────
  const goNext = () => {
    if (!nextQ) return
    setQuestion(nextQ)
    setNextQ(null)
    setAnswer('')
    setEvaluation(null)
    setPhase('question')
  }

  const progress = question ? (question.section_index + (phase === 'feedback' ? 1 : 0)) : 0
  const total    = session?.total_sections || 5
  const pct      = Math.round((progress / total) * 100)

  /* ── START ── */
  if (phase === 'start') return (
    <div style={s.page}>
      <div style={s.startCard}>
        <div style={s.startIcon}>🎤</div>
        <h2 style={s.startTitle}>Ready to Interview?</h2>
        <p style={s.startSub}>Role: <strong>{role}</strong></p>
        <p style={{ color: '#94a3b8', fontSize: 14, maxWidth: 360, textAlign: 'center', lineHeight: 1.7 }}>
          AI will generate 5 role-specific questions and evaluate each answer in real time.
        </p>
        {error && <div style={s.errorBox}>{error}</div>}
        <button onClick={startInterview} disabled={loading} style={s.primaryBtn}>
          {loading ? 'Generating…' : 'Start Interview →'}
        </button>
      </div>
    </div>
  )

  /* ── DONE ── */
  if (phase === 'done' && finalResult) return (
    <div style={s.page}>
      <div style={s.doneCard}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
        <h2 style={s.startTitle}>Interview Complete!</h2>
        <div style={s.finalScore}>
          <span style={{ fontSize: 52, fontWeight: 800, color: scoreColor(finalResult.average_score) }}>
            {finalResult.average_score}
          </span>
          <span style={{ fontSize: 24, color: scoreColor(finalResult.average_score) }}>%</span>
        </div>
        <div style={{ ...s.gradePill, background: scoreColor(finalResult.average_score) + '20', color: scoreColor(finalResult.average_score), border: `2px solid ${scoreColor(finalResult.average_score)}` }}>
          {finalResult.grade}
        </div>
        <p style={{ color: '#64748b', marginTop: 12, fontSize: 14 }}>
          {finalResult.total_sections} sections · {finalResult.total_score} total points
        </p>
        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => navigate(`/result/${session.session_id}`)} style={s.primaryBtn}>
            View Detailed Report
          </button>
          <button onClick={() => navigate('/home')} style={s.outlineBtn}>
            New Interview
          </button>
        </div>

        {/* Feedback prompt */}
        <div style={s.feedbackPrompt}>
          <div style={{ fontSize: 22, marginBottom: 6 }}>💬</div>
          <p style={{ fontSize: 14, color: '#475569', margin: '0 0 12px', fontWeight: 600 }}>
            How was your interview experience?
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 14px' }}>
            Your feedback helps us improve the platform for everyone.
          </p>
          <button onClick={() => navigate('/feedback', { state: { sessionId: session.session_id } })} style={s.feedbackBtn}>
            Give Feedback →
          </button>
        </div>
      </div>
    </div>
  )

  /* ── QUESTION / FEEDBACK ── */
  return (
    <div style={s.page}>
      <div style={s.interviewWrap}>

        {/* Progress */}
        <div style={s.progressWrap}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: '#4f46e5', fontWeight: 700 }}>
              {question?.section || ''}
            </span>
            <span style={{ fontSize: 13, color: '#94a3b8' }}>
              {progress}/{total} sections
            </span>
          </div>
          <div style={s.progressTrack}>
            <div style={{ ...s.progressFill, width: `${pct}%` }} />
          </div>
        </div>

        {/* Question card */}
        <div style={s.qCard}>
          <div style={s.qBadge}>Q{question?.question_number || 1}</div>
          <p style={s.qText}>{question?.question_text}</p>
        </div>

        {error && <div style={s.errorBox}>{error}</div>}

        {/* Answer */}
        {phase === 'question' && (
          <div style={s.answerWrap}>
            <label style={s.answerLabel}>Your Answer</label>
            <textarea
              rows={7}
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              placeholder="Type your detailed answer here…"
              style={s.textarea}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button onClick={submitAnswer} disabled={loading || !answer.trim()} style={s.primaryBtn}>
                {loading ? 'Evaluating…' : 'Submit Answer →'}
              </button>
            </div>
          </div>
        )}

        {/* Feedback */}
        {phase === 'feedback' && evaluation && (
          <div style={s.feedbackWrap}>
            {evaluation.ai_graded === false && (
              <div style={s.aiWarnBox}>
                📊 Score is based on answer completeness. Provide a detailed and accurate answer for best results.
              </div>
            )}
            <div style={s.evalHeader}>
              <span style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>AI Evaluation</span>
              <span style={{ ...s.scorePill, background: scoreColor(evaluation.score) + '20', color: scoreColor(evaluation.score), border: `1.5px solid ${scoreColor(evaluation.score)}` }}>
                {evaluation.score}% · {evaluation.grade}
              </span>
            </div>

            <div style={s.answerPreview}>
              <span style={s.previewLabel}>Your Answer</span>
              <p style={s.previewText}>{answer}</p>
            </div>

            <div style={s.feedbackBox}>
              <span style={s.feedbackLabel}>💬 Feedback</span>
              <p style={s.feedbackText}>{evaluation.feedback}</p>
            </div>

            {(evaluation.strengths || evaluation.improvements) && (
              <div style={s.twoCol}>
                {evaluation.strengths && (
                  <div style={s.strengthBox}>
                    <span style={s.strengthLabel}>✓ Strengths</span>
                    <p style={s.tinyText}>{evaluation.strengths}</p>
                  </div>
                )}
                {evaluation.improvements && (
                  <div style={s.improveBox}>
                    <span style={s.improveLabel}>→ To Improve</span>
                    <p style={s.tinyText}>{evaluation.improvements}</p>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={goNext} style={s.primaryBtn}>
                Next Question →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

const s = {
  page:         { minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '32px 16px 60px' },
  startCard:    { background: '#fff', borderRadius: 24, padding: '48px 40px', maxWidth: 480, width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40 },
  startIcon:    { fontSize: 52, marginBottom: 16 },
  startTitle:   { fontSize: 26, fontWeight: 800, color: '#1e293b', margin: '0 0 8px', textAlign: 'center' },
  startSub:     { fontSize: 15, color: '#64748b', marginBottom: 16 },
  doneCard:     { background: '#fff', borderRadius: 24, padding: '48px 40px', maxWidth: 480, width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40 },
  finalScore:   { display: 'flex', alignItems: 'flex-end', gap: 4, margin: '20px 0 12px' },
  gradePill:    { fontSize: 14, fontWeight: 800, padding: '6px 20px', borderRadius: 24 },
  errorBox:     { background: '#fff1f2', border: '1.5px solid #fecaca', color: '#ef4444', borderRadius: 10, padding: '12px 16px', fontSize: 13, marginBottom: 16, width: '100%', textAlign: 'center' },
  primaryBtn:   { background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 24px', fontSize: 15, fontWeight: 700, cursor: 'pointer' },
  outlineBtn:   { background: '#fff', color: '#475569', border: '1.5px solid #d1d5db', borderRadius: 8, padding: '12px 24px', fontSize: 15, fontWeight: 700, cursor: 'pointer' },
  feedbackPrompt:{ marginTop: 28, paddingTop: 24, borderTop: '1px solid #f1f5f9', textAlign: 'center', width: '100%' },
  feedbackBtn:  { background: '#f8fafc', color: '#4f46e5', border: '1.5px solid #4f46e5', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  interviewWrap:{ width: '100%', maxWidth: 700 },
  progressWrap: { marginBottom: 20 },
  progressTrack:{ height: 8, background: '#e2e8f0', borderRadius: 8 },
  progressFill: { height: '100%', background: '#4f46e5', borderRadius: 8, transition: 'width 0.5s ease' },
  qCard:        { background: '#fff', borderRadius: 20, padding: '28px 28px 24px', boxShadow: '0 1px 12px rgba(0,0,0,0.07)', marginBottom: 16 },
  qBadge:       { display: 'inline-block', background: '#f1f5f9', color: '#475569', fontSize: 12, fontWeight: 800, padding: '4px 12px', borderRadius: 20, marginBottom: 12, letterSpacing: 0.5 },
  qText:        { fontSize: 17, fontWeight: 700, color: '#1e293b', lineHeight: 1.6, margin: 0 },
  answerWrap:   { background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  answerLabel:  { display: 'block', fontSize: 13, fontWeight: 700, color: '#64748b', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  textarea:     { width: '100%', border: '2px solid #e2e8f0', borderRadius: 12, padding: '14px 16px', fontSize: 14, lineHeight: 1.7, color: '#1e293b', resize: 'vertical', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' },
  feedbackWrap: { background: '#fff', borderRadius: 16, padding: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  aiWarnBox: { background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', fontSize: 13, fontWeight: 600, borderRadius: 10, padding: '10px 14px', marginBottom: 14, lineHeight: 1.5 },
  evalHeader:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  scorePill:    { fontSize: 13, fontWeight: 700, padding: '5px 14px', borderRadius: 20 },
  answerPreview:{ background: '#f8fafc', borderRadius: 10, padding: '12px 14px', marginBottom: 12, borderLeft: '3px solid #e2e8f0' },
  previewLabel: { fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 4 },
  previewText:  { fontSize: 13, color: '#475569', margin: 0, lineHeight: 1.6 },
  feedbackBox:  { background: '#eff6ff', borderRadius: 10, padding: '14px 16px', marginBottom: 12, borderLeft: '3px solid #3b82f6' },
  feedbackLabel:{ fontSize: 11, fontWeight: 700, color: '#3b82f6', textTransform: 'uppercase', letterSpacing: 0.8, display: 'block', marginBottom: 6 },
  feedbackText: { fontSize: 14, color: '#1e40af', margin: 0, lineHeight: 1.7 },
  twoCol:       { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 },
  strengthBox:  { background: '#f0fdf4', borderRadius: 10, padding: '12px', borderLeft: '3px solid #10b981' },
  strengthLabel:{ fontSize: 11, fontWeight: 700, color: '#10b981', display: 'block', marginBottom: 4 },
  improveBox:   { background: '#fff7ed', borderRadius: 10, padding: '12px', borderLeft: '3px solid #f59e0b' },
  improveLabel: { fontSize: 11, fontWeight: 700, color: '#f59e0b', display: 'block', marginBottom: 4 },
  tinyText:     { fontSize: 12, color: '#475569', margin: 0, lineHeight: 1.5 },
}

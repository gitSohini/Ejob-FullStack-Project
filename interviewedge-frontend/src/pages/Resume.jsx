import { useState, useRef, useEffect } from 'react'
import api from '../api/axios'

const ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Developer',
  'HR Round',
  'Data Scientist',
  'DevOps Engineer',
  'Mobile Developer',
  'UI/UX Designer',
  'Software Engineer',
  'Project Manager',
]

const SECTION_LABELS = {
  contact_info:    { label: 'Contact Info',     icon: '📇' },
  work_experience: { label: 'Work Experience',  icon: '💼' },
  education:       { label: 'Education',        icon: '🎓' },
  skills:          { label: 'Skills',           icon: '🛠️' },
  projects:        { label: 'Projects',         icon: '📁' },
  formatting:      { label: 'Formatting',       icon: '📐' },
}

const STATUS_COLORS = {
  Good:        { bg: '#d1fae5', color: '#065f46' },
  Missing:     { bg: '#fee2e2', color: '#991b1b' },
  Incomplete:  { bg: '#fef3c7', color: '#92400e' },
  Weak:        { bg: '#fef3c7', color: '#92400e' },
  Fair:        { bg: '#fef3c7', color: '#92400e' },
  Poor:        { bg: '#fee2e2', color: '#991b1b' },
}

function ScoreRing({ score, size = 80, stroke = 7, color = '#4f46e5' }) {
  const r   = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="middle"
        fill={color} fontSize={size * 0.22} fontWeight={800}
        style={{ transform: `rotate(90deg) translate(0, -${size/2}px) translate(${size/2}px, 0px)` }}>
        {score}
      </text>
    </svg>
  )
}

export default function Resume() {
  const [file,      setFile]      = useState(null)
  const [role,      setRole]      = useState('Software Engineer')
  const [dragging,  setDragging]  = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [result,    setResult]    = useState(null)
  const [error,     setError]     = useState('')
  const [history,   setHistory]   = useState([])
  const [showHist,  setShowHist]  = useState(false)
  const fileRef = useRef()

  useEffect(() => {
    api.get('/resume/history')
      .then(res => setHistory(res.data))
      .catch(() => {})
  }, [])

  const handleFile = (f) => {
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain']
    if (!allowed.includes(f.type) && !f.name.match(/\.(pdf|doc|docx|txt)$/i)) {
      setError('Only PDF, DOC, DOCX, or TXT files are supported.')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('File must be under 5 MB.')
      return
    }
    setFile(f)
    setError('')
    setResult(null)
  }

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const handleAnalyse = async () => {
    if (!file) { setError('Please upload a resume file first.'); return }
    setLoading(true); setError(''); setResult(null)
    const form = new FormData()
    form.append('resume', file)
    form.append('role', role)
    try {
      const res = await api.post('/resume/analyse', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
      // Refresh history
      const hist = await api.get('/resume/history')
      setHistory(hist.data)
    } catch (err) {
      const msg = err?.response?.data?.message || 'Analysis failed.'
      const hint = err?.response?.data?.hint || ''
      setError(msg + (hint ? ' ' + hint : ''))
    }
    setLoading(false)
  }

  const scoreColor = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#4f46e5' : s >= 40 ? '#f59e0b' : '#ef4444'
  const analysis   = result?.analysis

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: 60 }}>

      {/* Hero */}
      <div style={s.hero}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>📄</div>
        <h2 style={s.heroTitle}>AI Resume Analyser</h2>
        <p style={s.heroSub}>Upload your resume and get instant AI-powered feedback on content, ATS score, and role fit</p>
      </div>

      <div style={s.wrap}>
        <div style={s.grid}>

          {/* ── Left: Upload Panel ── */}
          <div>
            {/* Upload zone */}
            <div style={s.card}>
              <h5 style={s.cardTitle}>Upload Your Resume</h5>

              <div
                onDragOver={e => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current.click()}
                style={{
                  ...s.dropZone,
                  borderColor: dragging ? '#4f46e5' : file ? '#10b981' : '#cbd5e1',
                  background:  dragging ? '#eef2ff' : file ? '#f0fdf4' : '#fafafa',
                }}>
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt"
                  style={{ display: 'none' }} onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />

                {file ? (
                  <>
                    <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
                    <div style={{ fontWeight: 700, color: '#065f46', fontSize: 15 }}>{file.name}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                      {(file.size / 1024).toFixed(1)} KB · Click to change
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 40, marginBottom: 10 }}>📎</div>
                    <div style={{ fontWeight: 700, color: '#1e293b', fontSize: 15, marginBottom: 4 }}>
                      Drag & drop or click to upload
                    </div>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>PDF, DOC, DOCX, or TXT · Max 5 MB</div>
                  </>
                )}
              </div>

              {/* Role selector */}
              <div style={{ marginTop: 20 }}>
                <label style={s.label}>Target Role</label>
                <select style={s.select} value={role} onChange={e => setRole(e.target.value)}>
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              {error && <div style={s.errorBox}>{error}</div>}

              <button onClick={handleAnalyse} disabled={loading || !file}
                style={{ ...s.analyseBtn, opacity: loading || !file ? 0.65 : 1, cursor: loading || !file ? 'default' : 'pointer' }}>
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2" /> Analysing with AI…</>
                ) : '🔍 Analyse Resume'}
              </button>
            </div>

            {/* Tips card */}
            <div style={{ ...s.card, marginTop: 16 }}>
              <h6 style={{ fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>📋 Resume Tips</h6>
              {[
                '✅ Use clear section headings (Experience, Education, Skills)',
                '✅ Quantify achievements ("Increased performance by 40%")',
                '✅ Include relevant keywords for the target role',
                '✅ Keep it to 1-2 pages maximum',
                '✅ Use action verbs (Built, Designed, Led, Improved)',
                '✅ Include GitHub / LinkedIn / portfolio links',
              ].map((tip, i) => (
                <div key={i} style={{ fontSize: 13, color: '#475569', marginBottom: 8, lineHeight: 1.5 }}>{tip}</div>
              ))}
            </div>

            {/* History */}
            {history.length > 0 && (
              <div style={{ ...s.card, marginTop: 16 }}>
                <button onClick={() => setShowHist(!showHist)}
                  style={{ width: '100%', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', padding: 0 }}>
                  <h6 style={{ fontWeight: 700, color: '#0f172a', margin: 0 }}>🕓 Past Analyses ({history.length})</h6>
                  <span style={{ color: '#4f46e5', fontSize: 18 }}>{showHist ? '−' : '+'}</span>
                </button>
                {showHist && (
                  <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {history.map((h, i) => (
                      <div key={i} style={{ background: '#f8fafc', borderRadius: 10, padding: '12px 14px', border: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{h.filename}</div>
                          <span style={{ fontSize: 14, fontWeight: 800, color: scoreColor(h.overall_score) }}>{h.overall_score}%</span>
                        </div>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                          {h.role} · {new Date(h.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Right: Results Panel ── */}
          <div>
            {!analysis && !loading && (
              <div style={s.emptyState}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>📊</div>
                <h5 style={{ color: '#1e293b', fontWeight: 700 }}>Your analysis will appear here</h5>
                <p style={{ color: '#94a3b8', fontSize: 14 }}>Upload your resume and click Analyse Resume to get started</p>
              </div>
            )}

            {loading && (
              <div style={s.emptyState}>
                <div className="spinner-border" style={{ color: '#4f46e5', width: 48, height: 48 }} />
                <p style={{ color: '#64748b', marginTop: 20, fontSize: 15, fontWeight: 600 }}>
                  AI is reading your resume…
                </p>
                <p style={{ color: '#94a3b8', fontSize: 13 }}>This may take 10–20 seconds</p>
              </div>
            )}

            {analysis && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Overall score card */}
                <div style={{ ...s.card, background: 'linear-gradient(135deg, #0f172a, #1e293b)', color: '#fff' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 8 }}>
                        {result.filename} · {result.role}
                      </div>
                      <h3 style={{ color: '#fff', fontWeight: 900, margin: '0 0 8px', fontSize: 22 }}>
                        Overall Score
                      </h3>
                      <div style={{ display: 'inline-block', background: scoreColor(analysis.overall_score) + '30', color: scoreColor(analysis.overall_score), padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 800, border: `1px solid ${scoreColor(analysis.overall_score)}50` }}>
                        {analysis.overall_grade}
                      </div>
                      <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13, margin: '12px 0 0', lineHeight: 1.7, maxWidth: 380 }}>
                        {analysis.summary}
                      </p>
                    </div>
                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <svg width={110} height={110} style={{ transform: 'rotate(-90deg)' }}>
                        <circle cx={55} cy={55} r={46} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={9} />
                        <circle cx={55} cy={55} r={46} fill="none" stroke={scoreColor(analysis.overall_score)} strokeWidth={9}
                          strokeDasharray={`${(analysis.overall_score / 100) * 2 * Math.PI * 46} ${2 * Math.PI * 46}`}
                          strokeLinecap="round" style={{ transition: 'stroke-dasharray 1s ease' }} />
                      </svg>
                      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                        <div style={{ fontSize: 26, fontWeight: 900, color: scoreColor(analysis.overall_score) }}>{analysis.overall_score}</div>
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>/ 100</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ATS + Role Fit */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[
                    { label: 'ATS Score', score: analysis.ats_score, feedback: analysis.ats_feedback, icon: '🤖' },
                    { label: 'Role Fit',  score: analysis.role_fit,   feedback: analysis.role_fit_feedback, icon: '🎯' },
                  ].map((m, i) => (
                    <div key={i} style={s.card}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                        <span style={{ fontSize: 20 }}>{m.icon}</span>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{m.label}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 18, fontWeight: 800, color: scoreColor(m.score) }}>{m.score}%</span>
                      </div>
                      <div style={{ height: 6, background: '#f1f5f9', borderRadius: 8, marginBottom: 10 }}>
                        <div style={{ height: '100%', width: `${m.score}%`, background: scoreColor(m.score), borderRadius: 8, transition: 'width 0.8s' }} />
                      </div>
                      <p style={{ fontSize: 12, color: '#64748b', margin: 0, lineHeight: 1.6 }}>{m.feedback}</p>
                    </div>
                  ))}
                </div>

                {/* Section breakdown */}
                {analysis.sections && Object.keys(analysis.sections).length > 0 && (
                  <div style={s.card}>
                    <h6 style={s.cardTitle}>Section Breakdown</h6>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {Object.entries(analysis.sections).map(([key, sec]) => {
                        const meta = SECTION_LABELS[key] || { label: key, icon: '📌' }
                        const sc   = typeof sec === 'object' ? sec : {}
                        const statusStyle = STATUS_COLORS[sc.status] || { bg: '#f1f5f9', color: '#64748b' }
                        return (
                          <div key={key} style={{ borderBottom: '1px solid #f8fafc', paddingBottom: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                              <span style={{ fontSize: 18 }}>{meta.icon}</span>
                              <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', flex: 1 }}>{meta.label}</span>
                              <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 10px', borderRadius: 20, background: statusStyle.bg, color: statusStyle.color }}>
                                {sc.status}
                              </span>
                              <span style={{ fontSize: 14, fontWeight: 800, color: scoreColor(sc.score || 0), minWidth: 36, textAlign: 'right' }}>
                                {sc.score ?? '—'}%
                              </span>
                            </div>
                            <div style={{ height: 5, background: '#f1f5f9', borderRadius: 6, marginLeft: 28 }}>
                              <div style={{ height: '100%', width: `${sc.score || 0}%`, background: scoreColor(sc.score || 0), borderRadius: 6, transition: 'width 0.8s' }} />
                            </div>
                            {sc.feedback && (
                              <p style={{ fontSize: 12, color: '#64748b', margin: '6px 0 0 28px', lineHeight: 1.6 }}>{sc.feedback}</p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Strengths & Improvements */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ ...s.card, borderLeft: '4px solid #10b981' }}>
                    <h6 style={{ fontWeight: 700, color: '#065f46', marginBottom: 12 }}>✅ Strengths</h6>
                    {(analysis.strengths || []).length === 0
                      ? <p style={{ fontSize: 13, color: '#94a3b8' }}>None identified.</p>
                      : (analysis.strengths || []).map((st, i) => (
                        <div key={i} style={{ fontSize: 13, color: '#1e293b', marginBottom: 8, display: 'flex', gap: 8 }}>
                          <span style={{ color: '#10b981', flexShrink: 0 }}>✓</span> {st}
                        </div>
                      ))}
                  </div>
                  <div style={{ ...s.card, borderLeft: '4px solid #f59e0b' }}>
                    <h6 style={{ fontWeight: 700, color: '#92400e', marginBottom: 12 }}>⚠️ To Improve</h6>
                    {(analysis.improvements || []).length === 0
                      ? <p style={{ fontSize: 13, color: '#94a3b8' }}>None identified.</p>
                      : (analysis.improvements || []).map((im, i) => (
                        <div key={i} style={{ fontSize: 13, color: '#1e293b', marginBottom: 8, display: 'flex', gap: 8 }}>
                          <span style={{ color: '#f59e0b', flexShrink: 0 }}>→</span> {im}
                        </div>
                      ))}
                  </div>
                </div>

                {/* Missing keywords */}
                {(analysis.keywords_missing || []).length > 0 && (
                  <div style={s.card}>
                    <h6 style={{ fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>🔑 Missing Keywords for {result.role}</h6>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {analysis.keywords_missing.map((kw, i) => (
                        <span key={i} style={{ background: '#fff1f2', color: '#be123c', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20, border: '1px solid #fecdd3' }}>
                          + {kw}
                        </span>
                      ))}
                    </div>
                    <p style={{ fontSize: 12, color: '#64748b', margin: '12px 0 0' }}>
                      Add these keywords to improve ATS compatibility and role fit.
                    </p>
                  </div>
                )}

                {/* Reanalyse button */}
                <button onClick={() => { setResult(null); setFile(null) }}
                  style={{ background: '#fff', border: '1.5px solid #e2e8f0', color: '#475569', padding: '11px', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                  ← Analyse Another Resume
                </button>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const s = {
  hero:       { textAlign: 'center', padding: '40px 16px 32px', background: 'linear-gradient(135deg,#0f172a,#1e293b)', marginBottom: 0 },
  heroTitle:  { fontSize: 28, fontWeight: 900, color: '#fff', margin: '0 0 8px' },
  heroSub:    { fontSize: 15, color: 'rgba(255,255,255,0.6)', margin: 0, maxWidth: 560, marginInline: 'auto' },
  wrap:       { maxWidth: 1080, margin: '0 auto', padding: '32px 24px 0' },
  grid:       { display: 'grid', gridTemplateColumns: '360px 1fr', gap: 24, alignItems: 'start' },
  card:       { background: '#fff', borderRadius: 16, padding: '22px', border: '1px solid #f1f5f9', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' },
  cardTitle:  { fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 16px' },
  dropZone:   { border: '2px dashed', borderRadius: 14, padding: '36px 20px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', marginBottom: 0 },
  label:      { display: 'block', fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 8 },
  select:     { width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, color: '#0f172a', outline: 'none', background: '#fff' },
  errorBox:   { background: '#fff1f2', border: '1px solid #fecaca', color: '#be123c', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginTop: 14 },
  analyseBtn: { width: '100%', marginTop: 16, padding: '13px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#4f46e5,#7c3aed)', color: '#fff', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyState: { background: '#fff', borderRadius: 20, padding: '80px 40px', textAlign: 'center', border: '1px solid #f1f5f9', boxShadow: '0 1px 6px rgba(0,0,0,0.05)', minHeight: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
}

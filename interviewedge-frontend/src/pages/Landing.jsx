import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div>
      {/* Hero Section */}
      <div className="py-5 text-center"
        style={{ 
          background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)', 
          minHeight: '60vh',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          borderBottom: '1px solid #f1f5f9'
        }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="d-inline-flex align-items-center justify-content-center mb-3 rounded-pill px-3 py-1"
                style={{ background: '#e2e8f0', color: '#475569', fontSize: '0.85rem', fontWeight: 600 }}>
                ✨ Smart Career Preparation
              </div>
              <h1 className="display-4 fw-bold mb-4" style={{ color: '#0f172a', letterSpacing: '-0.02em' }}>AI Mock Interview Simulator</h1>
              <p className="lead mb-4" style={{ color: '#475569', fontSize: '1.15rem', lineHeight: '1.7' }}>
                Ace your next interview with AI-powered mock sessions,
                instant feedback, and personalised weak area reports.
              </p>
              <div className="d-flex gap-3 justify-content-center flex-wrap">
                <Link to="/register" className="btn btn-lg px-5 fw-bold text-white shadow-sm"
                  style={{ background: '#4f46e5', borderRadius: '8px', border: 'none' }}>
                  🚀 Get Started Free
                </Link>
                <Link to="/login" className="btn btn-lg px-5 fw-semibold"
                  style={{ color: '#475569', background: '#ffffff', border: '1.5px solid #d1d5db', borderRadius: '8px' }}>
                  Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-5" style={{ background: '#ffffff' }}>
        <div className="container py-4">
          <h2 className="text-center fw-bold mb-5" style={{ color: '#0f172a' }}>Why AI Mock Interview Simulator?</h2>
          <div className="row g-4">
            {[
              { icon: '🎯', title: 'Role-Specific Questions', desc: 'AI generates real questions tailored to your job role — Frontend, Backend, Fullstack, or HR.' },
              { icon: '🤖', title: 'Instant AI Feedback', desc: 'Every answer gets a confidence score, strength label, and detailed feedback from Gemini AI.' },
              { icon: '📊', title: 'Weak Area Report', desc: 'After every session, get a personalised report showing exactly what to improve and study next.' },
              { icon: '📋', title: 'Track Your Progress', desc: 'Full session history with ratings lets you see how you improve over time.' },
            ].map((f, i) => (
              <div key={i} className="col-md-6 col-lg-3">
                <div className="card h-100 text-center p-4"
                  style={{ border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 4px 12px rgba(15,23,42,0.03)', background: '#f8fafc' }}>
                  <div className="display-4 mb-3" style={{ opacity: 0.9 }}>{f.icon}</div>
                  <h5 className="fw-bold mb-2" style={{ color: '#1e293b' }}>{f.title}</h5>
                  <p className="small mb-0" style={{ color: '#64748b', lineHeight: '1.6' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-5 text-center"
        style={{ background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
        <div className="container py-3">
          <h2 className="fw-bold mb-3" style={{ color: '#0f172a' }}>Ready to ace your interview?</h2>
          <p className="lead mb-4" style={{ color: '#475569' }}>Join thousands of candidates who improved with AI Mock Interview Simulator</p>
          <Link to="/register" className="btn btn-lg px-5 fw-bold text-white shadow-sm"
            style={{ background: '#4f46e5', borderRadius: '8px', border: 'none' }}>
            Start for Free →
          </Link>
        </div>
      </div>
    </div>
  )
}

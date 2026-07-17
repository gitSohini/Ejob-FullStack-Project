import { useState, useEffect } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

const FAQS = [
  { q: 'Can I switch plans at any time?',       a: 'Yes — upgrade or downgrade anytime. Changes take effect immediately.' },
  { q: 'Is there a free trial for Pro?',        a: 'New users start on Free automatically. A 7-day Pro trial is available on request — contact support to activate it.' },
  { q: 'What payment methods do you accept?',  a: 'All major credit/debit cards (Visa, Mastercard, Amex), PayPal, and bank transfers for Enterprise.' },
  { q: 'Can I cancel anytime?',                a: 'Absolutely. Cancel from your account settings anytime. You keep access until the end of your billing period with no hidden fees.' },
  { q: 'How does team billing work?',          a: 'Enterprise is billed per seat. You get one invoice for the whole team and can add or remove seats each billing cycle.' },
]

export default function Plans() {
  const { user, updatePlan, currentPlan } = useAuth()

  const [plans,       setPlans]       = useState([])
  const [usage,       setUsage]       = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [subscribing, setSubscribing] = useState(null)
  const [error,       setError]       = useState('')
  const [toast,       setToast]       = useState(null)
  const [openFaq,     setOpenFaq]     = useState(null)
  const [billing,     setBilling]     = useState('monthly')

  useEffect(() => {
    Promise.all([
      api.get('/plans'),
      api.get('/plans/usage'),
    ]).then(([plansRes, usageRes]) => {
      setPlans(plansRes.data.plans || [])
      setUsage(usageRes.data)
      setLoading(false)
    }).catch(() => { setError('Failed to load plans.'); setLoading(false) })
  }, [])

  const handleSubscribe = async (plan) => {
    if (plan.id === currentPlan) return
    if (plan.id === 'enterprise') {
      showToast('📧 Our sales team will reach out shortly!')
      return
    }
    setSubscribing(plan.id)
    try {
      const res = await api.post('/plans/subscribe', { plan: plan.id })
      // Update AuthContext and localStorage immediately
      updatePlan(res.data.current_plan)
      setPlans(prev => prev.map(p => ({ ...p, is_current: p.id === res.data.current_plan })))
      // Refresh usage
      const usageRes = await api.get('/plans/usage')
      setUsage(usageRes.data)
      showToast(`🎉 Successfully switched to ${plan.name} plan!`)
    } catch (err) {
      showToast(err?.response?.data?.message || '❌ Subscription failed. Please try again.')
    }
    setSubscribing(null)
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3500)
  }

  const yearlyDiscount = 0.2
  const displayPrice = (price) => {
    if (price === 0) return '0'
    return billing === 'yearly' ? (price * (1 - yearlyDiscount)).toFixed(2) : price.toFixed(2)
  }

  const PLAN_STYLES = {
    free:       { color: '#64748b', highlight: '#f1f5f9', border: '#e2e8f0' },
    pro:        { color: '#4f46e5', highlight: '#eef2ff', border: '#4f46e5' },
    enterprise: { color: '#0f172a', highlight: '#f1f5f9', border: '#0f172a' },
  }

  return (
    <div style={s.page}>
      {/* Toast */}
      {toast && <div style={s.toast}>{toast}</div>}

      {/* Hero */}
      <div style={s.hero}>
        <h2 style={s.heroTitle}>Choose Your Plan</h2>
        <p style={s.heroSub}>Start free, upgrade when you're ready. No hidden fees.</p>

        {/* Billing toggle */}
        <div style={s.toggleWrap}>
          <button
            onClick={() => setBilling('monthly')}
            style={{ ...s.toggleBtn, background: billing === 'monthly' ? '#4f46e5' : 'transparent', color: billing === 'monthly' ? '#fff' : '#475569' }}>
            Monthly
          </button>
          <button
            onClick={() => setBilling('yearly')}
            style={{ ...s.toggleBtn, background: billing === 'yearly' ? '#4f46e5' : 'transparent', color: billing === 'yearly' ? '#fff' : '#475569' }}>
            Yearly
            <span style={s.savePill}>Save 20%</span>
          </button>
        </div>
      </div>

      {/* Current plan banner */}
      <div style={s.currentBanner}>
        <span>📌 Your current plan:</span>
        <strong style={{ color: '#4f46e5', marginLeft: 6 }}>
          {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}
        </strong>
        {usage && usage.limit !== -1 && (
          <span style={{ marginLeft: 16, fontSize: 13, color: '#64748b' }}>
            · {usage.used}/{usage.limit} interviews used this month
            {usage.limit_reached && (
              <span style={{ color: '#ef4444', fontWeight: 700, marginLeft: 6 }}>⚠️ Limit reached</span>
            )}
          </span>
        )}
        {usage && usage.limit === -1 && (
          <span style={{ marginLeft: 16, fontSize: 13, color: '#10b981', fontWeight: 600 }}>
            · ✅ Unlimited interviews
          </span>
        )}
      </div>

      {error && <div style={s.errorBox}>{error}</div>}

      {/* Plan Cards */}
      {loading ? (
        <div style={s.center}>
          <div className="spinner-border" style={{ color: '#4f46e5' }}></div>
          <p style={{ marginTop: 12, color: '#64748b' }}>Loading plans…</p>
        </div>
      ) : (
        <div style={s.grid}>
          {plans.map(plan => {
            const ps         = PLAN_STYLES[plan.id] || PLAN_STYLES.free
            const isCurrent  = plan.id === currentPlan
            const isLoading  = subscribing === plan.id

            let ctaLabel = plan.id === 'enterprise' ? 'Contact Sales' : `Upgrade to ${plan.name}`
            if (isCurrent) ctaLabel = '✓ Current Plan'
            if (plan.id === 'free' && currentPlan !== 'free') ctaLabel = 'Downgrade to Free'

            return (
              <div key={plan.id} style={{
                ...s.card,
                border:     `2px solid ${plan.id === 'pro' ? ps.border : isCurrent ? ps.border : '#f1f5f9'}`,
                boxShadow:  plan.id === 'pro' ? `0 8px 32px ${ps.color}22` : isCurrent ? `0 4px 20px ${ps.color}18` : '0 2px 12px rgba(0,0,0,0.06)',
                transform:  plan.id === 'pro' ? 'translateY(-6px)' : 'none',
              }}>

                {/* Badge */}
                {plan.badge && (
                  <div style={{ ...s.badge, background: ps.color }}>{plan.badge}</div>
                )}

                {/* Icon + Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{ ...s.planIcon, background: ps.highlight }}>
                    <span style={{ fontSize: 24 }}>{plan.icon}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#1e293b' }}>{plan.name}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>{plan.tagline}</div>
                  </div>
                </div>

                {/* Price */}
                <div style={s.priceRow}>
                  {plan.price === 0 ? (
                    <span style={{ fontSize: 40, fontWeight: 900, color: '#1e293b' }}>Free</span>
                  ) : (
                    <>
                      <span style={s.priceCurrency}>$</span>
                      <span style={{ ...s.priceAmount, color: ps.color }}>{displayPrice(plan.price)}</span>
                      <span style={s.pricePer}>
                        {plan.period}{billing === 'yearly' ? ' · billed yearly' : ''}
                      </span>
                    </>
                  )}
                </div>

                {billing === 'yearly' && plan.price > 0 && (
                  <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12, marginTop: -4 }}>
                    Was <s>${plan.price.toFixed(2)}/month</s>
                  </div>
                )}

                {/* CTA Button */}
                <button
                  onClick={() => handleSubscribe(plan)}
                  disabled={isCurrent || isLoading}
                  style={{
                    ...s.ctaBtn,
                    background: isCurrent
                      ? ps.highlight
                      : `linear-gradient(135deg,${ps.color},${ps.color}cc)`,
                    color:  isCurrent ? ps.color : '#fff',
                    border: isCurrent ? `2px solid ${ps.color}40` : 'none',
                    cursor: isCurrent ? 'default' : 'pointer',
                    opacity: isLoading ? 0.7 : 1,
                  }}>
                  {isLoading ? 'Processing…' : ctaLabel}
                </button>

                {/* Divider */}
                <div style={{ borderTop: '1px solid #f1f5f9', margin: '20px 0' }} />

                {/* Features */}
                <ul style={s.featureList}>
                  {(plan.features || []).map((f, i) => (
                    <li key={i} style={s.featureItem}>
                      <span style={{ color: f.included ? '#10b981' : '#cbd5e1', fontSize: 16, flexShrink: 0 }}>
                        {f.included ? '✓' : '✕'}
                      </span>
                      <span style={{ fontSize: 14, color: f.included ? '#1e293b' : '#94a3b8' }}>
                        {f.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}

      {/* Trust strip */}
      <div style={s.trustStrip}>
        {[
          { icon: '🔒', text: 'Secure payments via Stripe' },
          { icon: '↩️', text: 'Cancel anytime, no lock-in' },
          { icon: '🌍', text: 'Used by 1,200+ candidates' },
          { icon: '💬', text: '24/7 support for Pro & Enterprise' },
        ].map((t, i) => (
          <div key={i} style={s.trustItem}>
            <span style={{ fontSize: 20 }}>{t.icon}</span>
            <span style={{ fontSize: 13, color: '#64748b' }}>{t.text}</span>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div style={s.faqSection}>
        <h4 style={s.faqTitle}>Frequently Asked Questions</h4>
        <div style={s.faqList}>
          {FAQS.map((f, i) => (
            <div key={i} style={s.faqItem}>
              <button style={s.faqQ} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span>{f.q}</span>
                <span style={{ fontSize: 20, color: '#7c3aed', flexShrink: 0 }}>
                  {openFaq === i ? '−' : '+'}
                </span>
              </button>
              {openFaq === i && <div style={s.faqA}>{f.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const s = {
  page:          { background: '#f8fafc', minHeight: '100vh', padding: '0 0 60px' },
  toast:         { position: 'fixed', top: 24, right: 24, background: '#1e293b', color: '#fff', padding: '14px 22px', borderRadius: 14, fontSize: 14, fontWeight: 600, zIndex: 9999, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', maxWidth: 340 },
  hero:          { textAlign: 'center', padding: '56px 16px 40px', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)', borderBottom: '1px solid #e2e8f0', marginBottom: 0 },
  heroTitle:     { fontSize: 32, fontWeight: 800, color: '#0f172a', margin: '0 0 10px', letterSpacing: '-0.02em' },
  heroSub:       { fontSize: 15, color: '#475569', margin: '0 0 28px' },
  toggleWrap:    { display: 'inline-flex', background: '#e2e8f0', borderRadius: 12, padding: 4, gap: 4 },
  toggleBtn:     { border: 'none', borderRadius: 10, padding: '8px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s' },
  savePill:      { background: '#fef3c7', color: '#92400e', fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 20 },
  currentBanner: { background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '12px 32px', fontSize: 14, color: '#475569', textAlign: 'center' },
  errorBox:      { background: '#fee2e2', color: '#991b1b', padding: '12px 24px', fontSize: 14, textAlign: 'center' },
  center:        { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', gap: 12 },
  grid:          { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24, maxWidth: 1060, margin: '0 auto', padding: '40px 24px 0' },
  card:          { background: '#fff', borderRadius: 22, padding: '28px 26px', position: 'relative', overflow: 'hidden', transition: 'all 0.2s' },
  badge:         { position: 'absolute', top: 18, right: 18, color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 12px', borderRadius: 20 },
  planIcon:      { width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  priceRow:      { display: 'flex', alignItems: 'baseline', gap: 3, margin: '20px 0 8px' },
  priceCurrency: { fontSize: 16, fontWeight: 700, color: '#94a3b8', alignSelf: 'flex-start', marginTop: 10 },
  priceAmount:   { fontSize: 44, fontWeight: 900, lineHeight: 1 },
  pricePer:      { fontSize: 13, color: '#94a3b8', alignSelf: 'flex-end', marginBottom: 4 },
  ctaBtn:        { width: '100%', padding: '13px', borderRadius: 12, fontSize: 15, fontWeight: 800, transition: 'opacity 0.2s', marginTop: 4 },
  featureList:   { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 },
  featureItem:   { display: 'flex', alignItems: 'center', gap: 10 },
  trustStrip:    { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 28, padding: '36px 24px', maxWidth: 900, margin: '0 auto' },
  trustItem:     { display: 'flex', alignItems: 'center', gap: 8 },
  faqSection:    { maxWidth: 700, margin: '0 auto', padding: '0 24px' },
  faqTitle:      { fontSize: 22, fontWeight: 800, color: '#1e293b', textAlign: 'center', marginBottom: 20 },
  faqList:       { display: 'flex', flexDirection: 'column', gap: 4 },
  faqItem:       { background: '#fff', borderRadius: 12, overflow: 'hidden', border: '1px solid #f1f5f9' },
  faqQ:          { width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, color: '#1e293b', textAlign: 'left' },
  faqA:          { padding: '0 20px 16px', fontSize: 14, color: '#64748b', lineHeight: 1.7 },
}

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, TrendingUp, Zap, BarChart4, ShieldAlert, CheckCircle2, Sun, Moon } from 'lucide-react';

// Fixed-navbar-aware smooth scroll (offsets by 68px so content isn't hidden behind nav)
function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 68;
  window.scrollTo({ top, behavior: 'smooth' });
}

export default function MarketingLanding() {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('riq-theme') === 'dark'; } catch { return false; }
  });

  // Apply/remove dark class on <html> and persist preference
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('riq-dark');
      localStorage.setItem('riq-theme', 'dark');
    } else {
      document.documentElement.classList.remove('riq-dark');
      localStorage.setItem('riq-theme', 'light');
    }
  }, [dark]);

  const handleLogin = () => {
    navigate('/app/dashboard');
  };

  // ── Theme-aware color tokens ──
  const t = {
    bg: dark ? '#0a0a0f' : '#f9fafb',
    navBg: dark ? 'rgba(10,10,15,0.92)' : 'rgba(255,255,255,0.92)',
    navBorder: dark ? 'rgba(255,255,255,0.07)' : '#f3f4f6',
    text: dark ? '#c4c4d4' : '#666666',
    textDark: dark ? '#f1f1f5' : '#0a0a0a',
    cardBg: dark ? '#13131a' : '#ffffff',
    cardBorder: dark ? 'rgba(255,255,255,0.08)' : '#f3f4f6',
    sectionAlt: dark ? '#0d0d14' : '#f3f4f6',
    inputBg: dark ? '#1a1a24' : '#18181b',
  };

  return (
    <div style={{ minHeight: '100vh', background: t.bg, color: t.text, fontFamily: 'Inter, sans-serif', overflowX: 'hidden', transition: 'background 0.3s, color 0.3s' }}>

      {/* ══ NAVBAR ══ */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: 64,
        background: t.navBg, backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${t.navBorder}`, zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 16, color: 'white' }}>R</span>
          <span style={{ fontWeight: 800, fontSize: 18, color: t.textDark, letterSpacing: '-0.02em' }}>Return<span style={{ background: 'linear-gradient(90deg,#4f8ef7,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>IQ</span></span>
        </div>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          {[
            { label: 'Product', id: 'product' },
            { label: 'How it works', id: 'how-it-works' },
            { label: 'Pricing', id: 'pricing' },
            { label: 'Docs', id: 'docs' },
          ].map(({ label, id }) => (
            <button
              key={id}
              id={`nav-${id}`}
              onClick={() => scrollTo(id)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: 600, color: t.text,
                padding: '6px 4px', transition: 'color 0.18s'
              }}
              onMouseEnter={e => (e.currentTarget.style.color = t.textDark)}
              onMouseLeave={e => (e.currentTarget.style.color = t.text)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Right side: theme toggle + login */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Dark/Light toggle */}
          <button
            id="theme-toggle"
            onClick={() => setDark(d => !d)}
            title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              width: 38, height: 38, borderRadius: 10,
              background: dark ? 'rgba(79,142,247,0.12)' : '#f3f4f6',
              border: dark ? '1px solid rgba(79,142,247,0.3)' : '1px solid #e5e7eb',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', transition: 'all 0.2s',
              color: dark ? '#7eb0ff' : '#555'
            }}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <Link to="/login" style={{ fontSize: 13, fontWeight: 700, color: t.textDark, textDecoration: 'none' }}>Log in</Link>
          <button
            onClick={handleLogin}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 18px',
              borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer',
              border: 'none', letterSpacing: '0.02em',
              background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
              color: 'white', boxShadow: '0 4px 15px rgba(79,142,247,0.35)',
              transition: 'all 0.18s'
            }}
          >
            Start Free Trial <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* ══ HERO / PRODUCT ══ */}
      <section id="product" style={{ paddingTop: 120, paddingBottom: 96, padding: '120px 48px 96px', maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '7fr 5fr', gap: 64, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: dark ? 'rgba(79,142,247,0.1)' : '#eff6ff', border: `1px solid ${dark ? 'rgba(79,142,247,0.3)' : '#bfdbfe'}`, color: '#4f8ef7', padding: '6px 14px', borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', maxWidth: 'fit-content' }}>
            <Sparkles size={12} style={{ animation: 'spin 3s linear infinite' }} /> Launching ReturnIQ v1.0
          </div>
          <h1 style={{ fontSize: 'clamp(40px, 5vw, 70px)', fontWeight: 900, color: t.textDark, letterSpacing: '-0.04em', lineHeight: 0.95, textTransform: 'uppercase', margin: 0 }}>
            Know why they <span style={{ background: 'linear-gradient(135deg,#4f8ef7,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>returned it</span> — before it happens again.
          </h1>
          <p style={{ fontSize: 18, color: t.text, maxWidth: 520, lineHeight: 1.65, margin: 0 }}>
            Stop losing hours reading messy customer comments. ReturnIQ's AI agent classifies the true reason for product returns, groups themes semantically, and gives concrete fixes.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <button onClick={handleLogin} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 12, fontWeight: 700, fontSize: 14, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#4f8ef7,#8b5cf6)', color: 'white', boxShadow: '0 6px 20px rgba(79,142,247,0.4)', transition: 'all 0.2s' }}>
              Start Free Trial <ArrowRight size={16} />
            </button>
            <button onClick={() => scrollTo('how-it-works')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 12, fontWeight: 700, fontSize: 14, border: `1px solid ${t.cardBorder}`, cursor: 'pointer', background: t.cardBg, color: t.textDark, transition: 'all 0.2s' }}>
              How it works
            </button>
          </div>
        </div>

        {/* Mockup card */}
        <div style={{ position: 'relative' }}>
          <div style={{ transform: 'rotate(3deg)', transition: 'transform 0.5s', background: '#0c0c0c', border: '1px solid #27272a', borderRadius: 28, padding: 24, boxShadow: '0 40px 80px rgba(0,0,0,0.4)', aspectRatio: '4/3', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}
            onMouseEnter={e => (e.currentTarget.style.transform = 'rotate(0deg)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'rotate(3deg)')}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #27272a', paddingBottom: 16 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {['#ef4444','#f59e0b','#22c55e'].map(c => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'block' }} />)}
              </div>
              <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#71717a' }}>RET-ANALYST // RECURRING_PATTERNS</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flex: 1, padding: '16px 0' }}>
              {[85, 60, 45, 95, 30].map((h, i) => (
                <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: '4px 4px 0 0', background: `rgba(79,142,247,${0.2 + i * 0.14})`, transition: 'background 0.2s' }} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #27272a', paddingTop: 10, fontFamily: 'monospace', fontSize: 10, color: '#71717a' }}>
              {['Sizing','Defect','Desc','Late','Mind'].map(l => <span key={l}>{l}</span>)}
            </div>
            {/* Floating alert */}
            <div style={{ position: 'absolute', bottom: 20, left: 16, right: 16, background: '#18181b', border: '1px solid #3f3f46', borderRadius: 12, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', animation: 'bounce 4s ease infinite' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', display: 'block', boxShadow: '0 0 8px #ef4444' }} />
                <div>
                  <div style={{ color: 'white', fontSize: 11, fontWeight: 700, fontFamily: 'monospace' }}>SEVERITY: HIGH</div>
                  <div style={{ color: '#71717a', fontSize: 9, fontFamily: 'monospace' }}>SKU-1042 // AeroGlide Shoes</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#f87171', fontFamily: 'monospace', fontWeight: 700, fontSize: 14 }}>82.4%</div>
                <div style={{ color: '#71717a', fontSize: 9, fontFamily: 'monospace', textTransform: 'uppercase' }}>Runs Small</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ SOCIAL PROOF ══ */}
      <section style={{ padding: '80px 48px', background: dark ? '#0d0d14' : '#f3f4f680', borderTop: `1px solid ${t.cardBorder}`, borderBottom: `1px solid ${t.cardBorder}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 56px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(79,142,247,0.12)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.25)', maxWidth: 'fit-content', margin: '0 auto' }}>Customer Results</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: t.textDark, letterSpacing: '-0.03em', textTransform: 'uppercase', margin: 0 }}>Proven Reduction in Return Volumes</h2>
            <p style={{ margin: 0 }}>E-commerce retailers are saving margins and improving CX in just weeks.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {[
              { i: 'J', name: 'Jake R.', role: 'VP of Ops', tag: 'Apparel', quote: '"Cut returns 23% in 6 weeks"', steps: ['AI detected crewneck tee running small', 'Updated sizing dimensions on listing', 'Added size comparison popups to product'], saved: '$42,500' },
              { i: 'M', name: 'Martha L.', role: 'CX Director', tag: 'Electronics', quote: '"Resolved faulty QC suppliers"', steps: ['Identified dead speaker fault in Earbuds', 'Flagged batch #7 to supplier in China', 'Received credits for the defective unit stock'], saved: '$18,700' },
              { i: 'A', name: 'Alex G.', role: 'Founder', tag: 'Outdoors', quote: '"Expectation match aligned"', steps: ['AI highlighted tent leaks under comments', 'Clarified water ratings on the tent description', 'Refunds stopped completely in weeks'], saved: '$29,100' },
            ].map((c) => (
              <div key={c.name} style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 28, padding: 32, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transition: 'box-shadow 0.2s' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: dark ? '#21212e' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: t.textDark }}>{c.i}</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: t.textDark }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: t.text }}>{c.role}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: 'rgba(79,142,247,0.12)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{c.tag}</span>
                  </div>
                  <h3 style={{ fontSize: 20, fontWeight: 800, color: t.textDark, margin: 0 }}>{c.quote}</h3>
                  <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${t.cardBorder}`, paddingTop: 16 }}>
                    {c.steps.map(s => <li key={s} style={{ fontSize: 13, color: t.text }}>{s}</li>)}
                  </ol>
                </div>
                <div style={{ marginTop: 24, paddingTop: 16, borderTop: `1px solid ${t.cardBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: t.text, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Revenue Saved</span>
                  <span style={{ fontSize: 24, fontWeight: 900, color: '#10b981' }}>{c.saved}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ══ */}
      <section id="features" style={{ padding: '80px 48px', maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 56px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(79,142,247,0.12)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.25)', maxWidth: 'fit-content', margin: '0 auto' }}>AI Features</span>
          <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: t.textDark, letterSpacing: '-0.03em', textTransform: 'uppercase', margin: 0 }}>Supercharge Return Audits</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
          {[
            { Icon: BarChart4, iconBg: 'rgba(79,142,247,0.12)', iconColor: '#4f8ef7', title: 'AI Reason Classification', desc: 'Skip standard dropdown options selected by buyers. Our agent parses plain-text customer feedback to classify the true reason category.' },
            { Icon: TrendingUp, iconBg: 'rgba(139,92,246,0.12)', iconColor: '#8b5cf6', title: 'Semantic Pattern Detection', desc: 'Leverages local embeddings to group comment trends semantically within products, bringing specific complaints like "weak seams" into view.' },
            { Icon: ShieldAlert, iconBg: 'rgba(239,68,68,0.12)', iconColor: '#ef4444', title: 'Product Risk Ranking', desc: 'Ranks all items using a configurable severity score. Flags outliers and rising trends immediately before profit margins shrink.' },
            { Icon: Zap, iconBg: 'rgba(16,185,129,0.12)', iconColor: '#10b981', title: 'Actionable AI Recommendations', desc: 'Connects product anomalies to structured recommendations including supplier audits, description updates, and size chart edits.' },
          ].map((f) => (
            <div key={f.title} style={{ background: dark ? '#13131a' : '#f9fafb', border: `1px solid ${t.cardBorder}`, borderRadius: 32, padding: 36, display: 'flex', flexDirection: 'column', gap: 16, transition: 'all 0.2s' }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: f.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <f.Icon size={22} color={f.iconColor} />
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: t.textDark, margin: 0 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: t.text, lineHeight: 1.65, margin: 0, flex: 1 }}>{f.desc}</p>
              <button onClick={handleLogin} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#4f8ef7', padding: 0, textAlign: 'left' }}>Try it free →</button>
            </div>
          ))}
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section id="how-it-works" style={{ padding: '80px 48px', background: dark ? '#0d0d14' : 'white', borderTop: `1px solid ${t.cardBorder}`, borderBottom: `1px solid ${t.cardBorder}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 56px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(79,142,247,0.12)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.25)', maxWidth: 'fit-content', margin: '0 auto' }}>Pipeline Workflow</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: t.textDark, letterSpacing: '-0.03em', textTransform: 'uppercase', margin: 0 }}>How ReturnIQ operates</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
            {[
              { phase: '01', title: 'Import Returns', desc: 'CSV upload, API sync, or webhooks load pending entries.' },
              { phase: '02', title: 'AI Classifies', desc: 'Llama models identify true refund reasons on raw texts.' },
              { phase: '03', title: 'Pattern Clustering', desc: 'Semantic embeddings group specific user complaint themes.' },
              { phase: '04', title: 'Products Ranked', desc: 'Configurable severity scoring highlights at-risk SKUs.' },
              { phase: '05', title: 'Recommendations', desc: 'AI crafts context-rich, concrete business tasks.' },
            ].map((s) => (
              <div key={s.phase} style={{ background: dark ? '#13131a' : '#f9fafb', border: `1px solid ${t.cardBorder}`, borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 176 }}>
                <span style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: 700, color: t.textDark }}>PHASE {s.phase}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: t.textDark, marginBottom: 6 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: t.text }}>{s.desc}</div>
                </div>
              </div>
            ))}
            <div style={{ background: 'linear-gradient(135deg,#4f8ef7,#8b5cf6)', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 176 }}>
              <span style={{ fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 4, background: '#10b981', color: 'black', letterSpacing: '0.08em', textTransform: 'uppercase', maxWidth: 'fit-content' }}>PHASE 06</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'white', marginBottom: 6 }}>You Take Action</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>Implement actions and save thousands in returns.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ LIVE PREVIEW ══ */}
      <section style={{ padding: '80px 48px', background: '#060608', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ maxWidth: 600, marginBottom: 48 }}>
            <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(255,255,255,0.06)', color: '#8b8b9e', border: '1px solid rgba(255,255,255,0.08)', marginBottom: 16 }}>Live Control Center</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: 'white', letterSpacing: '-0.03em', textTransform: 'uppercase', marginBottom: 12 }}>Interactive Operational Preview</h2>
            <p style={{ color: '#71717a', fontSize: 15 }}>Continuous telemetry monitoring and AI pattern parsing in background execution.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { label: 'STAGE_1_PARSER', sub: 'AVG CLASSIFICATION SPEED', value: '0.38s', color: '#22c55e', badge: '● Running', live: true },
              { label: 'STAGE_2_EMBEDDER', sub: 'EMBEDDINGS IN PGVECTOR', value: '40,192', color: '#f1f1f5', badge: '384_DIM' },
              { label: 'STAGE_3_SIGNAL', sub: 'PEAK SEVERITY SCORE', value: '82.4', color: '#ef4444', badge: '7 ELEVATED' },
              { label: 'STAGE_4_SAVINGS', sub: 'REFUNDS PREVENTED THIS WEEK', value: '$4,200', color: '#22c55e', badge: 'ACTIVE' },
            ].map((stat) => (
              <div key={stat.label} style={{ background: '#13131a', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 148 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: 9, color: '#52525b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{stat.label}</span>
                  <span style={{ fontFamily: 'monospace', fontSize: 9, color: stat.live ? '#22c55e' : '#52525b', fontWeight: 700 }}>{stat.badge}</span>
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 30, fontWeight: 900, color: stat.color }}>{stat.value}</div>
                <div style={{ fontFamily: 'monospace', fontSize: 9, color: '#52525b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PRICING ══ */}
      <section id="pricing" style={{ padding: '80px 48px', background: dark ? '#0a0a0f' : 'white', borderBottom: `1px solid ${t.cardBorder}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 56px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(79,142,247,0.12)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.25)', maxWidth: 'fit-content', margin: '0 auto' }}>Pricing</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: t.textDark, letterSpacing: '-0.03em', textTransform: 'uppercase', margin: 0 }}>Simple, transparent pricing</h2>
            <p style={{ margin: 0 }}>Start free. Scale as you grow. No surprises.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24, maxWidth: 900, margin: '0 auto' }}>
            {[
              { name: 'Starter', price: 'Free', period: 'forever', highlight: false, features: ['Up to 500 returns/month','AI classification','Dashboard analytics','CSV import','Email support'], cta: 'Get started free' },
              { name: 'Growth', price: '$99', period: '/month', highlight: true, features: ['Up to 10,000 returns/month','Everything in Starter','Semantic pattern clustering','Product risk ranking','AI recommendations','Priority support'], cta: 'Start free trial' },
              { name: 'Enterprise', price: 'Custom', period: '', highlight: false, features: ['Unlimited returns','Everything in Growth','Dedicated onboarding','Custom integrations','SLA & uptime guarantee','Dedicated account manager'], cta: 'Contact sales' },
            ].map((plan) => (
              <div key={plan.name} style={{ borderRadius: 28, padding: 32, display: 'flex', flexDirection: 'column', border: plan.highlight ? '1px solid rgba(79,142,247,0.35)' : `1px solid ${t.cardBorder}`, background: plan.highlight ? 'linear-gradient(135deg,rgba(79,142,247,0.1),rgba(139,92,246,0.08))' : t.cardBg, position: 'relative', overflow: 'hidden' }}>
                {plan.highlight && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,#4f8ef7,#8b5cf6)' }} />}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: t.text, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{plan.name}</span>
                  {plan.highlight && <span style={{ fontSize: 9, fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: 'rgba(79,142,247,0.2)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Most Popular</span>}
                </div>
                <div style={{ marginBottom: 28 }}>
                  <span style={{ fontSize: 48, fontWeight: 900, color: t.textDark, letterSpacing: '-0.04em' }}>{plan.price}</span>
                  <span style={{ fontSize: 13, color: t.text }}>{plan.period}</span>
                </div>
                <ul style={{ margin: '0 0 28px', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: t.text }}>
                      <CheckCircle2 size={14} color="#10b981" style={{ flexShrink: 0 }} /> {f}
                    </li>
                  ))}
                </ul>
                <button onClick={handleLogin} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 20px', borderRadius: 12, fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer', background: plan.highlight ? 'linear-gradient(135deg,#4f8ef7,#8b5cf6)' : dark ? '#21212e' : '#f3f4f6', color: plan.highlight ? 'white' : t.textDark, transition: 'all 0.2s' }}>
                  {plan.cta} <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ DOCS ══ */}
      <section id="docs" style={{ padding: '80px 48px', background: dark ? '#0d0d14' : '#f9fafb', borderBottom: `1px solid ${t.cardBorder}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 56px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', background: 'rgba(79,142,247,0.12)', color: '#7eb0ff', border: '1px solid rgba(79,142,247,0.25)', maxWidth: 'fit-content', margin: '0 auto' }}>Documentation</span>
            <h2 style={{ fontSize: 'clamp(28px,4vw,48px)', fontWeight: 900, color: t.textDark, letterSpacing: '-0.03em', textTransform: 'uppercase', margin: 0 }}>Get integrated in minutes</h2>
            <p style={{ margin: 0 }}>Everything you need to connect your store and start analyzing returns.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {[
              { icon: '📂', title: 'CSV Bulk Import', desc: 'Upload your existing returns as a CSV. Accepts standard Shopify, WooCommerce, and custom column layouts.', cta: 'View CSV docs' },
              { icon: '🔌', title: 'REST API Reference', desc: 'Full OpenAPI spec covering returns ingestion, product analytics, and recommendations endpoints with JWT auth.', cta: 'View API docs' },
              { icon: '⚡', title: 'Webhook Integration', desc: 'Receive real-time POST payloads whenever a return is classified or a new recommendation is generated.', cta: 'View Webhook docs' },
            ].map((doc) => (
              <div key={doc.title} style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 28, padding: 32, display: 'flex', flexDirection: 'column', gap: 16, transition: 'box-shadow 0.2s' }}>
                <span style={{ fontSize: 36 }}>{doc.icon}</span>
                <h3 style={{ fontSize: 20, fontWeight: 800, color: t.textDark, margin: 0 }}>{doc.title}</h3>
                <p style={{ fontSize: 13, color: t.text, lineHeight: 1.65, flex: 1, margin: 0 }}>{doc.desc}</p>
                <button onClick={handleLogin} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, color: '#4f8ef7', padding: 0, textAlign: 'left' }}>{doc.cta} →</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FOOTER CTA ══ */}
      <footer style={{ background: '#020204', color: 'white', padding: '96px 48px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 24 }}>
          <h2 style={{ fontSize: 'clamp(32px,5vw,72px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 0.9, textTransform: 'uppercase', maxWidth: 800, margin: 0 }}>
            Start reducing your returns rate today.
          </h2>
          <p style={{ color: '#71717a', maxWidth: 400, margin: 0 }}>Integrate with Shopify, Stripe, or Supabase. Set up in 15 minutes.</p>
          <div style={{ display: 'flex', gap: 12, width: '100%', maxWidth: 440, marginTop: 12 }}>
            <input type="email" placeholder="Enter your work email" style={{ flex: 1, padding: '14px 20px', background: '#13131a', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, color: 'white', fontSize: 13, fontWeight: 600, outline: 'none' }} />
            <button onClick={handleLogin} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 22px', background: 'white', color: 'black', fontWeight: 700, fontSize: 13, borderRadius: 12, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              Get Started <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 80, paddingTop: 24, borderTop: '1px solid rgba(255,255,255,0.05)', color: '#3f3f46', fontSize: 12, fontWeight: 600, flexWrap: 'wrap', gap: 16 }}>
            <span>© 2026 ReturnIQ Technologies Inc. All rights reserved.</span>
            <div style={{ display: 'flex', gap: 24 }}>
              {[['Pricing','pricing'],['Docs','docs'],['How it works','how-it-works']].map(([label, id]) => (
                <button key={id} onClick={() => scrollTo(id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3f3f46', fontSize: 12, fontWeight: 600, transition: 'color 0.18s' }}
                  onMouseEnter={e => (e.currentTarget.style.color = 'white')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#3f3f46')}
                >{label}</button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

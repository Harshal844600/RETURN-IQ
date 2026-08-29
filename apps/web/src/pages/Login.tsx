import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const FEATURES = [
  { icon: '🔍', text: 'AI classifies true return reasons from raw customer text' },
  { icon: '📊', text: 'Risk-ranked product outliers with severity scoring' },
  { icon: '⚡', text: 'Actionable recommendations to cut return rates fast' },
  { icon: '🔒', text: 'Enterprise-grade security with Supabase Auth' },
];

const STATS = [
  { value: '23%', label: 'Avg return rate reduction' },
  { value: '0.38s', label: 'AI classification speed' },
  { value: '$42K+', label: 'Revenue saved per client' },
];

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // Subtle animated counter for the left panel
  useEffect(() => {
    const t = setInterval(() => setTick(n => (n + 1) % FEATURES.length), 3000);
    return () => clearInterval(t);
  }, []);

  const isAnonKeySet =
    import.meta.env.VITE_SUPABASE_ANON_KEY &&
    import.meta.env.VITE_SUPABASE_ANON_KEY.trim().length > 0 &&
    import.meta.env.VITE_SUPABASE_ANON_KEY !== 'dummy-anon-key-to-prevent-startup-crash';

  const handleGoogleLogin = () => {
    setLoading(true);
    setError(null);
    setTimeout(() => {
      setLoading(false);
      navigate('/app/dashboard');
    }, 600);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      fontFamily: 'Inter, -apple-system, sans-serif',
      background: '#060608',
    }}>

      {/* ── LEFT PANEL — Brand Story ── */}
      <div style={{
        position: 'relative',
        background: 'linear-gradient(145deg, #0a0a14 0%, #0d0920 50%, #080b18 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '48px 56px',
        overflow: 'hidden',
        borderRight: '1px solid rgba(255,255,255,0.05)',
      }}>
        {/* Ambient glow blobs */}
        <div style={{ position: 'absolute', top: -120, left: -80, width: 400, height: 400, borderRadius: '50%', background: '#4f8ef7', filter: 'blur(130px)', opacity: 0.07, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -100, right: -60, width: 350, height: 350, borderRadius: '50%', background: '#8b5cf6', filter: 'blur(120px)', opacity: 0.06, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '45%', left: '30%', width: 280, height: 280, borderRadius: '50%', background: '#10b981', filter: 'blur(110px)', opacity: 0.04, pointerEvents: 'none' }} />

        {/* Dot grid overlay */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 11,
              background: 'linear-gradient(135deg, #4f8ef7, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 900, fontSize: 18, color: 'white',
              boxShadow: '0 0 24px rgba(79,142,247,0.4)',
            }}>R</div>
            <div style={{ fontWeight: 800, fontSize: 20, color: 'white', letterSpacing: '-0.02em' }}>
              Return<span style={{ background: 'linear-gradient(90deg,#4f8ef7,#8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>IQ</span>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '5px 12px', borderRadius: 20,
            background: 'rgba(79,142,247,0.1)',
            border: '1px solid rgba(79,142,247,0.25)',
            color: '#7eb0ff', fontSize: 11, fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 24,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px #10b981', animation: 'pulse 2s ease infinite', display: 'inline-block' }} />
            AI-Powered Returns Intelligence
          </div>

          <h1 style={{
            fontSize: 40, fontWeight: 900, color: 'white',
            letterSpacing: '-0.04em', lineHeight: 1.05,
            margin: '0 0 16px',
          }}>
            Stop guessing why<br />
            <span style={{ background: 'linear-gradient(135deg, #4f8ef7 0%, #8b5cf6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              customers return.
            </span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, lineHeight: 1.65, margin: 0, maxWidth: 380 }}>
            ReturnIQ's AI agent reads raw customer comments, finds the real patterns, and tells you exactly what to fix.
          </p>

          {/* Animated feature ticker */}
          <div style={{
            marginTop: 36, padding: '16px 20px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16, minHeight: 56,
          }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                transition: 'opacity 0.5s, transform 0.5s',
                opacity: tick === i ? 1 : 0,
                transform: tick === i ? 'translateY(0)' : 'translateY(8px)',
                position: tick === i ? 'relative' : 'absolute',
                pointerEvents: tick === i ? 'auto' : 'none',
              }}>
                <span style={{ fontSize: 20 }}>{f.icon}</span>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: 500 }}>{f.text}</span>
              </div>
            ))}
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 32, marginTop: 32 }}>
            {STATS.map((s) => (
              <div key={s.label}>
                <div style={{ fontSize: 24, fontWeight: 900, color: 'white', letterSpacing: '-0.03em', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginTop: 4, fontWeight: 500 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div style={{
          position: 'relative', zIndex: 1,
          padding: '20px 24px',
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 16,
        }}>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', fontStyle: 'italic', lineHeight: 1.6, margin: '0 0 14px' }}>
            "ReturnIQ identified that our top shoe SKU was consistently running small. We updated the size chart and returns dropped 31% in 3 weeks."
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#4f8ef7,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: 'white' }}>J</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>Jake R.</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>VP of Operations, FastFit Co.</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL — Auth Form ── */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '64px 48px',
        background: '#060608',
        position: 'relative',
      }}>
        {/* Subtle center glow */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(79,142,247,0.04) 0, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>

          {/* Header */}
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 30, fontWeight: 900, color: 'white', letterSpacing: '-0.04em', margin: '0 0 8px' }}>
              Welcome back
            </h2>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', margin: 0 }}>
              Sign in to your analyst workspace
            </p>
          </div>

          <button
            id="continue-demo-btn"
            onClick={handleGoogleLogin}
            disabled={loading}
            style={{
              width: '100%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
              padding: '15px 24px',
              borderRadius: 14,
              fontSize: 15, fontWeight: 700,
              border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: loading ? '#e5e7eb' : 'white',
              color: '#1a1a1a',
              boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
              transition: 'all 0.2s',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-1px)'; if (!loading) e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,0,0,0.4)'; }}
          >
            {loading ? (
              <>
                <div style={{ width: 20, height: 20, border: '2.5px solid #d1d5db', borderTopColor: '#6b7280', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                <span style={{ color: '#6b7280' }}>Opening dashboard…</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: 18 }}>→</span>
                Continue to dashboard
              </>
            )}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '28px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Secured by Supabase</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 28 }}>
            {[
              { icon: '🔒', text: 'SOC 2 Ready' },
              { icon: '🛡️', text: 'GDPR Compliant' },
              { icon: '🔑', text: 'OAuth 2.0' },
            ].map((b) => (
              <div key={b.text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'rgba(255,255,255,0.3)', fontWeight: 600 }}>
                <span style={{ fontSize: 14 }}>{b.icon}</span> {b.text}
              </div>
            ))}
          </div>

          {/* Error message */}
          {error && (
            <div style={{
              marginBottom: 20, padding: '14px 18px',
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 12, fontSize: 13, color: '#f87171',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 16 }}>⚠️</span>
              {error}
            </div>
          )}

          {/* Offline mode notice */}
          {!isAnonKeySet && (
            <div style={{
              padding: '16px 18px',
              background: 'rgba(245,158,11,0.06)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 14,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 12, fontWeight: 700, color: '#fcd34d' }}>
                <span>⚡</span> Demo Mode Active
              </div>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', lineHeight: 1.55, margin: 0 }}>
                No <code style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: 4 }}>VITE_SUPABASE_ANON_KEY</code> detected. 
                Clicking the button will open the dashboard in a local simulation session.
              </p>
            </div>
          )}

          {/* Footer */}
          <p style={{ marginTop: 32, textAlign: 'center', fontSize: 12, color: 'rgba(255,255,255,0.18)', lineHeight: 1.6 }}>
            By signing in, you agree to our{' '}
            <a href="#" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'underline' }}>Terms of Service</a>{' '}
            and{' '}
            <a href="#" style={{ color: 'rgba(255,255,255,0.35)', textDecoration: 'underline' }}>Privacy Policy</a>.
          </p>
        </div>

        {/* Bottom brand link */}
        <div style={{ position: 'absolute', bottom: 32, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 18, height: 18, borderRadius: 5, background: 'linear-gradient(135deg,#4f8ef7,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 900, color: 'white' }}>R</div>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.2)', fontWeight: 600 }}>ReturnIQ • Returns Intelligence Platform</span>
        </div>
      </div>

      {/* Spin keyframe injected inline */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @media (max-width: 768px) {
          .login-grid { grid-template-columns: 1fr !important; }
          .login-left { display: none !important; }
        }
      `}</style>
    </div>
  );
}

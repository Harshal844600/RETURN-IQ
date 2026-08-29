import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, RotateCcw, ShieldAlert, Zap, Upload,
  LogOut, ChevronRight, Sun, Moon
} from 'lucide-react';
import { supabase } from './supabaseClient';

// Pages imports
import MarketingLanding from './pages/MarketingLanding';
import Dashboard from './pages/Dashboard';
import Returns from './pages/Returns';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Recommendations from './pages/Recommendations';
import Import from './pages/Import';
import ReviewQueue from './pages/ReviewQueue';
import Login from './pages/Login';

const navLinks = [
  { path: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'ANALYTICS' },
  { path: '/app/returns', label: 'Returns Feed', icon: RotateCcw, section: 'ANALYTICS' },
  { path: '/app/products', label: 'Problem Products', icon: ShieldAlert, section: 'PRODUCTS' },
  { path: '/app/recommendations', label: 'AI Actions', icon: Zap, section: 'PRODUCTS' },
  { path: '/app/review', label: 'Review Queue', icon: ShieldAlert, section: 'PRODUCTS' },
  { path: '/app/import', label: 'Bulk Import', icon: Upload, section: 'DATA' },
];

function Sidebar({
  userEmail, userName, userAvatarUrl, onLogout
}: {
  userEmail: string | null;
  userName: string | null;
  userAvatarUrl: string | null;
  onLogout: () => void;
}) {
  const location = useLocation();
  const activePath = location.pathname;

  // Derive initials from the real display name, fallback to email prefix, then 'AD'
  const displayName = userName || (userEmail ? userEmail.split('@')[0] : 'Local Dev');
  const userInitials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Group nav links by section
  const sections = ['ANALYTICS', 'PRODUCTS', 'DATA'];

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div className="sidebar-logo-icon">R</div>
          <div className="sidebar-logo-text">Return<span>IQ</span></div>
        </Link>
      </div>
      <div className="sidebar-version">v1.0.0 • Production</div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {sections.map((section) => {
          const sectionLinks = navLinks.filter(l => l.section === section);
          if (sectionLinks.length === 0) return null;
          return (
            <div key={section}>
              <div className="sidebar-section-label">{section}</div>
              {sectionLinks.map((link) => {
                const Icon = link.icon;
                const isActive = activePath === link.path ||
                  (link.path === '/app/products' && activePath.startsWith('/app/products/'));
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                  >
                    <Icon size={15} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer user */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          {userAvatarUrl ? (
            <img
              src={userAvatarUrl}
              alt={displayName}
              title={userEmail || displayName}
              style={{ width: 32, height: 32, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <div className="sidebar-avatar">{userInitials}</div>
          )}
          <div className="sidebar-user-info">
            <div className="sidebar-user-name" title={userEmail || displayName}>
              {displayName}
            </div>
            <div className="sidebar-user-role">{userEmail || 'Local Session'}</div>
          </div>
          <button
            onClick={onLogout}
            className="sidebar-sign-out"
            title="Sign Out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function AppLayout({ children, pageTitle, pageSubtitle, actions }: {
  children: React.ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  actions?: React.ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userAvatarUrl, setUserAvatarUrl] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(() => {
    try { return localStorage.getItem('riq-theme') !== 'light'; } catch { return true; }
  });

  // Apply / remove light-mode class on <html> whenever isDark changes
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.remove('light-mode');
      localStorage.setItem('riq-theme', 'dark');
    } else {
      document.documentElement.classList.add('light-mode');
      localStorage.setItem('riq-theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    setUserEmail('demo@returniq.local');
    setUserName('Local Demo User');
    setUserAvatarUrl(null);
  }, []);

  const handleLogout = async () => {
    navigate('/login');
  };

  // Derive breadcrumb
  const currentNav = navLinks.find(l => location.pathname === l.path ||
    (l.path === '/app/products' && location.pathname.startsWith('/app/products/')));
  const breadcrumbLabel = currentNav?.label || 'Page';

  return (
    <div className="app-shell">
      {/* Mesh background */}
      <div className="mesh-bg" aria-hidden="true">
        <div className="mesh-orb mesh-orb-1" />
        <div className="mesh-orb mesh-orb-2" />
        <div className="mesh-orb mesh-orb-3" />
      </div>

      {/* Sidebar */}
      <Sidebar userEmail={userEmail} userName={userName} userAvatarUrl={userAvatarUrl} onLogout={handleLogout} />

      {/* Main */}
      <div className="main-content">
        {/* Topbar */}
        <header className="page-header">
          <div className="page-breadcrumb">
            <span>ReturnIQ</span>
            <ChevronRight size={12} className="page-breadcrumb-sep" />
            <span className="page-breadcrumb-current">{breadcrumbLabel}</span>
          </div>
          <div className="page-actions">
            {actions}
            {/* Theme toggle */}
            <button
              id="app-theme-toggle"
              onClick={() => setIsDark(d => !d)}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{
                width: 34, height: 34, borderRadius: 9,
                background: isDark ? 'rgba(79,142,247,0.1)' : 'rgba(37,99,235,0.07)',
                border: isDark ? '1px solid rgba(79,142,247,0.25)' : '1px solid rgba(37,99,235,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'all 0.2s',
                color: isDark ? '#7eb0ff' : '#2563eb', flexShrink: 0
              }}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {/* Page body */}
        <div className="page-body" style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MarketingLanding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/app/dashboard" element={<AppLayout pageTitle="Dashboard" pageSubtitle="Revenue retention & return intelligence"><Dashboard /></AppLayout>} />
        <Route path="/app/returns" element={<AppLayout pageTitle="Returns Feed" pageSubtitle="Live classification telemetry"><Returns /></AppLayout>} />
        <Route path="/app/products" element={<AppLayout pageTitle="Problem Products" pageSubtitle="Risk outlier detection"><Products /></AppLayout>} />
        <Route path="/app/products/:id" element={<AppLayout pageTitle="Product Audit" pageSubtitle="Deep-dive analysis"><ProductDetail /></AppLayout>} />
        <Route path="/app/recommendations" element={<AppLayout pageTitle="AI Actions" pageSubtitle="Automated improvement recommendations"><Recommendations /></AppLayout>} />
        <Route path="/app/review" element={<AppLayout pageTitle="Review Queue" pageSubtitle="Low-confidence AI reviews requiring action"><ReviewQueue /></AppLayout>} />
        <Route path="/app/import" element={<AppLayout pageTitle="Bulk Import" pageSubtitle="Upload CSV return data"><Import /></AppLayout>} />
      </Routes>
    </Router>
  );
}

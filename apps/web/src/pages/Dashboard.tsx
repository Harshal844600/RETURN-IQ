import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, RotateCcw, Zap, TrendingUp, TrendingDown,
  ArrowRight, ArrowUpRight, Minus
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  Cell, PieChart, Pie, Legend
} from 'recharts';
import { fetchWithAuth } from '../supabaseClient';

const COLORS = ['#4f8ef7', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#06b6d4', '#f97316'];

const MOCK_SUMMARY = {
  kpis: {
    total_returns: 200,
    total_refunded_cents: 1145600,
    return_rate: 0.0824,
    open_recommendations: 5
  },
  category_breakdown: [
    { true_reason_category: 'sizing_fit_issue', count: 82 },
    { true_reason_category: 'defective_or_damaged', count: 45 },
    { true_reason_category: 'not_as_described', count: 35 },
    { true_reason_category: 'changed_mind', count: 20 },
    { true_reason_category: 'late_delivery', count: 12 },
    { true_reason_category: 'found_cheaper_elsewhere', count: 6 }
  ],
  top_products: [
    { id: '1', title: 'Classic Comfort Crewneck Tee', sku: 'AP-TEE-101', category: 'Apparel', price_cents: 2999, image_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200', severity_score: 82.4, return_rate: 0.134, trend: 'rising', return_count: 32 },
    { id: '4', title: 'AeroGlide Lightweight Running Shoes', sku: 'FT-RUN-404', category: 'Footwear', price_cents: 12999, image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200', severity_score: 75.8, return_rate: 0.112, trend: 'rising', return_count: 24 },
    { id: '6', title: 'TrueWireless ANC Earbuds', sku: 'EL-BUD-606', category: 'Electronics', price_cents: 8999, image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200', severity_score: 68.2, return_rate: 0.098, trend: 'stable', return_count: 18 },
    { id: '10', title: 'Pathfinder Waterproof Tent', sku: 'OD-TNT-010', category: 'Outdoors', price_cents: 19999, image_url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=200', severity_score: 61.5, return_rate: 0.085, trend: 'rising', return_count: 15 },
    { id: '9', title: 'Organic Bamboo Bed Sheet Set', sku: 'HM-SHT-909', category: 'Home & Living', price_cents: 11999, image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200', severity_score: 55.4, return_rate: 0.076, trend: 'falling', return_count: 12 }
  ],
  recent_returns: [
    { id: '100', order_id: 'ORD-849302', return_date: '2026-08-28T14:32:00Z', customer_comment: 'Medium fits like an Extra Small. Sleeves are way too short. Material feels tight.', product_title: 'Classic Comfort Crewneck Tee', product_sku: 'AP-TEE-101', true_reason_category: 'sizing_fit_issue', sentiment: 'negative' },
    { id: '101', order_id: 'ORD-729104', return_date: '2026-08-28T11:15:00Z', customer_comment: 'The zipper pull tab broke in half on the first pull. Returning for a full refund.', product_title: 'TrueWireless ANC Earbuds', product_sku: 'EL-BUD-606', true_reason_category: 'defective_or_damaged', sentiment: 'negative' },
    { id: '102', order_id: 'ORD-291830', return_date: '2026-08-27T18:04:00Z', customer_comment: 'Color is a much darker green than pictured. I wanted moss green, this is forest green.', product_title: 'Heavyweight Fleece Hoodie', product_sku: 'AP-HD-303', true_reason_category: 'not_as_described', sentiment: 'neutral' },
    { id: '103', order_id: 'ORD-548192', return_date: '2026-08-27T09:40:00Z', customer_comment: 'Item was shipped late and took two weeks to arrive. Box was crushed. Decided to buy local.', product_title: 'Double-Walled Travel Mug', product_sku: 'HM-MUG-808', true_reason_category: 'late_delivery', sentiment: 'negative' },
    { id: '104', order_id: 'ORD-102948', return_date: '2026-08-26T16:50:00Z', customer_comment: 'I just found it cheaper elsewhere. Fine item, just overpriced.', product_title: 'Premium Stretch Denim Jeans', product_sku: 'AP-JNS-202', true_reason_category: 'found_cheaper_elsewhere', sentiment: 'neutral' }
  ]
};

function formatReason(reason: string | null | undefined) {
  const normalized = (reason || 'unclassified').toString().trim();
  if (!normalized || normalized === 'null' || normalized === 'undefined') return 'Unclassified';
  return normalized.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function normalizeCategoryBreakdown(items: Array<{ true_reason_category?: string | null; count?: number | string | null } | null> = []) {
  const normalized = (items || [])
    .filter(Boolean)
    .map((item) => ({
      true_reason_category: item!.true_reason_category || 'unclassified',
      count: Number(item!.count ?? 0)
    }))
    .filter((item) => Number.isFinite(item.count) && item.count >= 0)
  .sort((a, b) => b.count - a.count);

if (normalized.length === 0) {
  return [{ true_reason_category: 'unclassified', count: 1 }];
}

return normalized;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: 12,
        color: 'var(--text-primary)'
      }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 10 }}>{label}</div>
        <div style={{ fontWeight: 700 }}>{payload[0]?.value} returns</div>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState<typeof MOCK_SUMMARY>(MOCK_SUMMARY);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSummary() {
      setLoading(true);
      try {
        const response = await fetchWithAuth('/api/v1/dashboard/summary?days=30');
        if (response.ok) {
          const json = await response.json();
          if (json.kpis && json.top_products) {
            setData(json);
            setIsLive(true);
          }
        }
      } catch (err) {
        console.warn('Backend API offline. Displaying seed simulation dataset.');
      } finally {
        setLoading(false);
      }
    }
    fetchSummary();
  }, []);

  const kpis = [
    {
      label: 'Total Returns (30d)',
      value: data.kpis.total_returns.toLocaleString(),
      change: '+12 vs last month',
      changeDir: 'up' as const,
      icon: RotateCcw,
      iconBg: 'rgba(79,142,247,0.12)',
      iconColor: '#4f8ef7',
      glowClass: 'card-glow-blue'
    },
    {
      label: 'Amount Refunded',
      value: `$${(data.kpis.total_refunded_cents / 100).toLocaleString('en-US', { minimumFractionDigits: 0 })}`,
      change: '+$430 vs last month',
      changeDir: 'up' as const,
      icon: DollarSign,
      iconBg: 'rgba(239,68,68,0.12)',
      iconColor: '#ef4444',
      glowClass: 'card-glow-amber'
    },
    {
      label: 'Avg Return Rate',
      value: `${(data.kpis.return_rate * 100).toFixed(2)}%`,
      change: '▲ 0.8% vs last month',
      changeDir: 'up' as const,
      icon: TrendingUp,
      iconBg: 'rgba(245,158,11,0.12)',
      iconColor: '#f59e0b',
      glowClass: 'card-glow-amber'
    },
    {
      label: 'Open AI Actions',
      value: data.kpis.open_recommendations.toString(),
      change: 'Needs your attention',
      changeDir: 'neutral' as const,
      icon: Zap,
      iconBg: 'rgba(139,92,246,0.12)',
      iconColor: '#8b5cf6',
      glowClass: 'card-glow-violet'
    }
  ];

  const normalizedBreakdown = normalizeCategoryBreakdown(data.category_breakdown);
  const pieData = normalizedBreakdown.slice(0, 5).map((cat, i) => ({
    name: formatReason(cat.true_reason_category),
    value: Number(cat.count) || 0,
    color: COLORS[i]
  }));
  const totalBreakdown = normalizedBreakdown.reduce((sum, item) => sum + Number(item.count || 0), 0) || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Page Title Row */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <div className={`badge ${isLive ? 'badge-green' : 'badge-amber'}`}>
              <div className={`live-dot${isLive ? '' : ' offline'}`} />
              {isLive ? 'Live Data' : 'Seed Mode'}
            </div>
            <div className="badge badge-gray">Last 30 days</div>
          </div>
          <h1 className="page-title">Revenue Retention & Return Intel</h1>
          <p className="page-subtitle">AI-classified analysis powered by Groq LLM pipeline</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <Link to="/app/import" className="btn btn-secondary btn-sm">
            <ArrowUpRight size={13} /> Import CSV
          </Link>
          <Link to="/app/recommendations" className="btn btn-primary btn-sm">
            AI Actions <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid-kpis">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`stat-card ${kpi.glowClass} animate-fade-in animate-delay-${i + 1}`}
            >
              <div className="stat-card-icon" style={{ background: kpi.iconBg }}>
                <Icon size={18} color={kpi.iconColor} />
              </div>
              <div className="stat-card-label">{kpi.label}</div>
              <div className="stat-card-value">{loading ? <div className="skeleton" style={{ width: 80, height: 28 }} /> : kpi.value}</div>
              <div className={`stat-card-change ${kpi.changeDir}`}>
                {kpi.changeDir === 'up' ? <TrendingUp size={11} /> : kpi.changeDir === 'neutral' ? <Minus size={11} /> : <TrendingDown size={11} />}
                {kpi.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid-charts">
        {/* Bar Chart */}
        <div className="card card-lg card-glow-blue animate-fade-in animate-delay-2">
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">Returns by True Reason</div>
            <div className="section-subtitle">AI-classified from customer text — last 30 days</div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={normalizedBreakdown}
                layout="vertical"
                margin={{ left: 10, right: 10, top: 0, bottom: 0 }}
              >
                <XAxis type="number" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey="true_reason_category"
                  stroke="var(--text-muted)"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  width={90}
                  tickFormatter={(val) => (val || 'UNCLASSIFIED').split('_').map((w: string) => w[0].toUpperCase() + w.slice(1)).join(' ')}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-hover)' }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={22}>
                  {normalizedBreakdown.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card card-lg card-glow-violet animate-fade-in animate-delay-3">
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">Category Share</div>
            <div className="section-subtitle">Breakdown by volume</div>
          </div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', borderRadius: 10, color: 'var(--text-primary)', fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {pieData.slice(0, 4).map((cat, i) => {
              const pct = ((cat.value / totalBreakdown) * 100).toFixed(1);
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>{cat.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div className="progress-bar" style={{ width: 60 }}>
                      <div className="progress-bar-fill" style={{ width: `${pct}%`, background: cat.color }} />
                    </div>
                    <span className="mono" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Problem Products Table */}
      <div className="card card-lg animate-fade-in animate-delay-3">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div className="section-title">Top Problem Products</div>
            <div className="section-subtitle">Ranked by severity score — AI-computed risk outliers</div>
          </div>
          <Link to="/app/products" className="btn btn-secondary btn-sm">
            View All <ArrowRight size={12} />
          </Link>
        </div>
        <div className="scroll-x">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th style={{ textAlign: 'center' }}>Returns</th>
                <th style={{ textAlign: 'center' }}>Rate</th>
                <th style={{ textAlign: 'center' }}>Trend</th>
                <th style={{ textAlign: 'center' }}>Severity</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.top_products.map((prod) => {
                const severityColor = prod.severity_score >= 75 ? 'var(--accent-red)'
                  : prod.severity_score >= 55 ? 'var(--accent-amber)'
                    : 'var(--accent-emerald)';
                return (
                  <tr key={prod.sku}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img
                          src={prod.image_url}
                          alt={prod.title}
                          style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border-subtle)', flexShrink: 0 }}
                        />
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', maxWidth: 200 }}>{prod.title}</span>
                      </div>
                    </td>
                    <td><span className="mono badge badge-gray">{prod.sku}</span></td>
                    <td><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{prod.category}</span></td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>{prod.return_count}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className="mono" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{(prod.return_rate * 100).toFixed(1)}%</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`badge ${prod.trend === 'rising' ? 'badge-red' : prod.trend === 'falling' ? 'badge-green' : 'badge-blue'}`}>
                        {prod.trend === 'rising' ? <TrendingUp size={9} /> : prod.trend === 'falling' ? <TrendingDown size={9} /> : <Minus size={9} />}
                        {prod.trend}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '4px 10px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 800,
                        fontFamily: 'monospace',
                        background: `${severityColor}18`,
                        color: severityColor,
                        border: `1px solid ${severityColor}35`
                      }}>
                        {prod.severity_score}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/app/products/${prod.id}`} className="btn btn-secondary btn-sm">
                        Audit <ArrowRight size={11} />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Returns Feed */}
      <div className="card card-lg animate-fade-in animate-delay-4">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div className="section-title">Recent Returns Telemetry</div>
            <div className="section-subtitle">Real-time AI classification stream</div>
          </div>
          <Link to="/app/returns" className="btn btn-secondary btn-sm">
            All Returns <ArrowRight size={12} />
          </Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.recent_returns.map((ret) => (
            <div key={ret.id} className="feed-item">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="mono" style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 12 }}>{ret.order_id}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>•</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(ret.return_date).toLocaleDateString()}</span>
                  <span className="badge badge-blue">{ret.product_sku}</span>
                  <span className="badge badge-amber">{formatReason(ret.true_reason_category)}</span>
                </div>
                <span className={`badge ${ret.sentiment === 'negative' ? 'badge-red' : 'badge-gray'}`}>
                  {(ret.sentiment || 'neutral').toUpperCase()}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                "{ret.customer_comment}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

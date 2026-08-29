import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, DollarSign, RotateCcw, AlertTriangle, Lightbulb, TrendingUp, CheckCircle2, ShoppingBag } from 'lucide-react';
import { fetchWithAuth } from '../supabaseClient';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2563eb', '#ef4444', '#f97316', '#22c55e', '#8b5cf6'];

const PRODUCT_SEEDS = {
  '1': {
    product: { id: '1', title: 'Classic Comfort Crewneck Tee', sku: 'AP-TEE-101', category: 'Apparel', price_cents: 2999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200' },
    stats: { total_returns: 32, total_refunded_cents: 95968 },
    signal: { id: 'sig-1', return_count: 32, return_rate: 0.134, trend: 'rising', dominant_reason_category: 'sizing_fit_issue', dominant_reason_share: 0.68, severity_score: 82.4 },
    reasons: [
      { true_reason_category: 'sizing_fit_issue', count: 22 },
      { true_reason_category: 'changed_mind', count: 6 },
      { true_reason_category: 'late_delivery', count: 4 }
    ],
    history: [
      { month: '2026-03', count: 2 },
      { month: '2026-04', count: 4 },
      { month: '2026-05', count: 8 },
      { month: '2026-06', count: 12 },
      { month: '2026-07', count: 18 },
      { month: '2026-08', count: 32 }
    ],
    comments: [
      { customer_comment: 'Medium fits like an Extra Small. Sleeves are way too short.', true_reason_category: 'sizing_fit_issue', true_reason_subcategory: 'runs_small', sentiment: 'negative' },
      { customer_comment: 'Tight around the waist. Sizing is completely off.', true_reason_category: 'sizing_fit_issue', true_reason_subcategory: 'runs_small', sentiment: 'negative' },
      { customer_comment: 'Ordered my normal size L but it fits very narrow in the shoulders.', true_reason_category: 'sizing_fit_issue', true_reason_subcategory: 'incorrect_fit', sentiment: 'negative' },
      { customer_comment: 'Unraveled at the seam after the first cold wash cycle.', true_reason_category: 'defective_or_damaged', true_reason_subcategory: 'stitching_unravel', sentiment: 'negative' }
    ],
    recommendations: [
      { id: 'rec-1', title: 'Revise Sizing Chart & Guide', description: '68% of returns in the last 30 days cite sizing issues, concentrated in the "runs small" category. Recommend revising the sizing guide dimensions, adding a fit banner to the landing card, and adding sizing popups.', action_type: 'size_chart', estimated_impact: 'Could mitigate up to 40% of returns by matching customer fit expectations.', status: 'open' }
    ]
  },
  '2': {
    product: { id: '2', title: 'Premium Stretch Denim Jeans', sku: 'AP-JNS-202', category: 'Apparel', price_cents: 7999, supplier: 'BlueFabric Group', image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=200' },
    stats: { total_returns: 10, total_refunded_cents: 43000 },
    signal: { id: 'sig-2', return_count: 10, return_rate: 0.045, trend: 'stable', dominant_reason_category: 'sizing_fit_issue', dominant_reason_share: 0.56, severity_score: 35.2 },
    reasons: [
      { true_reason_category: 'sizing_fit_issue', count: 6 },
      { true_reason_category: 'changed_mind', count: 2 },
      { true_reason_category: 'late_delivery', count: 2 }
    ],
    history: [
      { month: '2026-03', count: 2 },
      { month: '2026-04', count: 2 },
      { month: '2026-05', count: 3 },
      { month: '2026-06', count: 4 },
      { month: '2026-07', count: 5 },
      { month: '2026-08', count: 10 }
    ],
    comments: [
      { customer_comment: 'Waist is lower than expected and the shape is very tight at the thighs.', true_reason_category: 'sizing_fit_issue', true_reason_subcategory: 'fit_issue', sentiment: 'negative' }
    ],
    recommendations: [
      { id: 'rec-2', title: 'Add fit guidance for waist and thigh shape', description: 'Customers are reporting a fit mismatch in the seat and thigh area. A clearer product fit note and updated measurements can reduce confusion.', action_type: 'size_chart', estimated_impact: 'Could address roughly a third of returns.', status: 'open' }
    ]
  },
  '3': {
    product: { id: '3', title: 'Heavyweight Fleece Hoodie', sku: 'AP-HD-303', category: 'Apparel', price_cents: 5999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200' },
    stats: { total_returns: 8, total_refunded_cents: 28000 },
    signal: { id: 'sig-3', return_count: 8, return_rate: 0.052, trend: 'stable', dominant_reason_category: 'not_as_described', dominant_reason_share: 0.5, severity_score: 32.1 },
    reasons: [
      { true_reason_category: 'not_as_described', count: 4 },
      { true_reason_category: 'late_delivery', count: 2 },
      { true_reason_category: 'changed_mind', count: 2 }
    ],
    history: [
      { month: '2026-03', count: 1 },
      { month: '2026-04', count: 2 },
      { month: '2026-05', count: 2 },
      { month: '2026-06', count: 3 },
      { month: '2026-07', count: 4 },
      { month: '2026-08', count: 8 }
    ],
    comments: [
      { customer_comment: 'The listing suggested a heavier knit than what arrives.', true_reason_category: 'not_as_described', true_reason_subcategory: 'material_mismatch', sentiment: 'neutral' }
    ],
    recommendations: [
      { id: 'rec-3', title: 'Refresh material specs for the hoodie', description: 'The product is being returned because the material feels lighter than advertised. Clarify fabric weight and garment drape in the listing.', action_type: 'update_listing', estimated_impact: 'Reduces expectation mismatch and returns before purchase.', status: 'in_progress' }
    ]
  },
  '4': {
    product: { id: '4', title: 'AeroGlide Lightweight Running Shoes', sku: 'FT-RUN-404', category: 'Footwear', price_cents: 12999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200' },
    stats: { total_returns: 24, total_refunded_cents: 92000 },
    signal: { id: 'sig-4', return_count: 24, return_rate: 0.112, trend: 'rising', dominant_reason_category: 'sizing_fit_issue', dominant_reason_share: 0.7, severity_score: 75.8 },
    reasons: [
      { true_reason_category: 'sizing_fit_issue', count: 17 },
      { true_reason_category: 'not_as_described', count: 5 },
      { true_reason_category: 'late_delivery', count: 2 }
    ],
    history: [
      { month: '2026-03', count: 4 },
      { month: '2026-04', count: 5 },
      { month: '2026-05', count: 8 },
      { month: '2026-06', count: 11 },
      { month: '2026-07', count: 16 },
      { month: '2026-08', count: 24 }
    ],
    comments: [
      { customer_comment: 'Runs about a half size small. My toes hit the toe box.', true_reason_category: 'sizing_fit_issue', true_reason_subcategory: 'runs_small', sentiment: 'negative' }
    ],
    recommendations: [
      { id: 'rec-4', title: 'Add a fit note to the shoe card', description: 'This product is trending with size-fit complaints. Add a half-size note and rework the sizing chart to lower returns.', action_type: 'size_chart', estimated_impact: 'Can reduce the dominant return cause by a meaningful share.', status: 'open' }
    ]
  },
  '5': {
    product: { id: '5', title: 'Urban Explorer Waterproof Boots', sku: 'FT-BST-505', category: 'Footwear', price_cents: 15999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=200' },
    stats: { total_returns: 14, total_refunded_cents: 70000 },
    signal: { id: 'sig-5', return_count: 14, return_rate: 0.068, trend: 'rising', dominant_reason_category: 'not_as_described', dominant_reason_share: 0.51, severity_score: 48.6 },
    reasons: [
      { true_reason_category: 'not_as_described', count: 7 },
      { true_reason_category: 'sizing_fit_issue', count: 4 },
      { true_reason_category: 'late_delivery', count: 3 }
    ],
    history: [
      { month: '2026-03', count: 1 },
      { month: '2026-04', count: 2 },
      { month: '2026-05', count: 4 },
      { month: '2026-06', count: 5 },
      { month: '2026-07', count: 7 },
      { month: '2026-08', count: 14 }
    ],
    comments: [
      { customer_comment: 'The product description promised all-weather support but the material feels flimsy.', true_reason_category: 'not_as_described', true_reason_subcategory: 'material_quality', sentiment: 'negative' }
    ],
    recommendations: [
      { id: 'rec-5', title: 'Update waterproofing claims', description: 'Customers expect heavier weatherproof performance. Reword the claims to match actual protection levels and material quality.', action_type: 'update_listing', estimated_impact: 'Prevents misaligned expectations before product purchase.', status: 'open' }
    ]
  },
  '6': {
    product: { id: '6', title: 'TrueWireless Active Noise Cancelling Earbuds', sku: 'EL-BUD-606', category: 'Electronics', price_cents: 8999, supplier: 'SoundTech Corp', image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200' },
    stats: { total_returns: 18, total_refunded_cents: 59000 },
    signal: { id: 'sig-6', return_count: 18, return_rate: 0.098, trend: 'stable', dominant_reason_category: 'defective_or_damaged', dominant_reason_share: 0.59, severity_score: 68.2 },
    reasons: [
      { true_reason_category: 'defective_or_damaged', count: 11 },
      { true_reason_category: 'not_as_described', count: 4 },
      { true_reason_category: 'late_delivery', count: 3 }
    ],
    history: [
      { month: '2026-03', count: 2 },
      { month: '2026-04', count: 3 },
      { month: '2026-05', count: 4 },
      { month: '2026-06', count: 7 },
      { month: '2026-07', count: 10 },
      { month: '2026-08', count: 18 }
    ],
    comments: [
      { customer_comment: 'One earbud was dead on arrival and sounded distorted.', true_reason_category: 'defective_or_damaged', true_reason_subcategory: 'audio_failure', sentiment: 'negative' }
    ],
    recommendations: [
      { id: 'rec-6', title: 'Flag ANC earbuds batch review', description: 'The major cause is failure out of the box. Review manufacturing quality checks and supplier QC before continuing shipments.', action_type: 'qc_review', estimated_impact: 'Stops recurring defects and supplier quality leakage.', status: 'open' }
    ]
  }
};

const DEFAULT_DETAIL = PRODUCT_SEEDS['1'];

function buildMockDetailForProduct(productId: string | undefined): any {
  return (PRODUCT_SEEDS as Record<string, any>)[productId || '1'] || DEFAULT_DETAIL;
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(() => buildMockDetailForProduct(id));
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchProductDetails() {
      setLoading(true);
      try {
        const response = await fetchWithAuth(`/api/v1/products/${id}`);
        if (response.ok) {
          const json = await response.json();
          if (json.product) {
            setData(json);
            setIsLive(true);
          } else {
            setData(buildMockDetailForProduct(id));
          }
        } else {
          setData(buildMockDetailForProduct(id));
        }
      } catch (err) {
        console.warn('Backend API offline. Displaying seed simulation product audit.');
        setData(buildMockDetailForProduct(id));
      } finally {
        setLoading(false);
      }
    }
    fetchProductDetails();
  }, [id]);

  const updateRecStatus = async (recId: string, newStatus: string) => {
    // Optimistic UI update
    setData((prev: any) => ({
      ...prev,
      recommendations: (Array.isArray(prev?.recommendations) ? prev.recommendations : []).map((r: any) =>
        r.id === recId ? { ...r, status: newStatus } : r
      )
    }));

    if (isLive) {
      try {
        await fetchWithAuth(`/api/v1/recommendations/${recId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus })
        });
      } catch (err) {
        console.error('Failed to update recommendation status:', err);
      }
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'open': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'in_progress': return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
      case 'done': return 'bg-green-50 text-green-700 border border-green-200';
      default: return 'bg-zinc-100 text-zinc-600';
    }
  };

  const recommendations = Array.isArray(data?.recommendations) ? data.recommendations : [];
  const statusLabel = (status?: string) => String(status || 'open').replace(/_/g, ' ');
  const actionLabel = (actionType?: string) => String(actionType || 'general').replace(/_/g, ' ');

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8 w-full">
      {/* Back button */}
      <div>
        <Link to="/app/products" className="inline-flex items-center gap-1 text-xs font-bold text-[#666666] hover:text-[#0a0a0a] transition-all">
          <ArrowLeft size={14} /> Back to risk ledger
        </Link>
      </div>

      {/* Main product header block */}
      <div className="bg-white border border-[#f3f4f6] rounded-[32px] p-8 flex flex-col md:flex-row justify-between gap-8 items-start md:items-center">
        <div className="flex items-center gap-6">
          <img
            src={data.product.image_url || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200'}
            alt={data.product.title}
            className="w-20 h-20 rounded-2xl object-cover border border-[#e5e7eb]"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="tag-badge !bg-gray-100 !text-gray-700">{data.product.category}</span>
              <span className="tag-badge status-badge-review font-mono">{data.product.sku}</span>
            </div>
            <h1 className="text-2xl font-black text-[#0a0a0a] mt-2 uppercase tracking-tight">{data.product.title}</h1>
            <p className="text-xs text-[#666666] mt-1">Supplier: <span className="font-bold text-[#0a0a0a]">{data.product.supplier}</span> • Retail: ${(data.product.price_cents / 100).toFixed(2)}</p>
          </div>
        </div>

        {/* Highlight stats */}
        <div className="flex gap-6 flex-wrap">
          <div className="bg-[#f9fafb] border border-[#f3f4f6] p-4 rounded-2xl text-center min-w-32">
            <span className="text-[9px] text-[#666666] uppercase block font-bold tracking-wider">Severity Risk</span>
            <span className="text-2xl font-black text-[#0a0a0a] mt-1 block">
              {data.signal ? data.signal.severity_score : 'N/A'}
            </span>
          </div>
          <div className="bg-[#f9fafb] border border-[#f3f4f6] p-4 rounded-2xl text-center min-w-32">
            <span className="text-[9px] text-[#666666] uppercase block font-bold tracking-wider">30d Return Rate</span>
            <span className="text-2xl font-black text-red-500 mt-1 block">
              {data.signal ? `${(data.signal.return_rate * 100).toFixed(1)}%` : 'N/A'}
            </span>
          </div>
          <div className="bg-[#f9fafb] border border-[#f3f4f6] p-4 rounded-2xl text-center min-w-32">
            <span className="text-[9px] text-[#666666] uppercase block font-bold tracking-wider">Total Refunded</span>
            <span className="text-2xl font-black text-[#0a0a0a] mt-1 block">
              ${(data.stats.total_refunded_cents / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
      </div>

      {/* Charts layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Return history chart */}
        <div className="lg:col-span-8 bg-white border border-[#f3f4f6] rounded-[32px] p-8 flex flex-col gap-6">
          <h3 className="text-[#0a0a0a] text-lg font-extrabold uppercase tracking-tight">Return Volume History (6 Months)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.history}>
                <XAxis dataKey="month" stroke="#a1a1aa" fontSize={11} />
                <YAxis stroke="#a1a1aa" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                <Area type="monotone" dataKey="count" stroke="#2563eb" fillOpacity={0.1} fill="#2563eb" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reasons share chart */}
        <div className="lg:col-span-4 bg-white border border-[#f3f4f6] rounded-[32px] p-8 flex flex-col gap-6">
          <h3 className="text-[#0a0a0a] text-lg font-extrabold uppercase tracking-tight">True Reason Breakdown</h3>
          <div className="h-64 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.reasons}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {data.reasons.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <span className="text-xs text-zinc-400 block font-bold">DOMINANT</span>
              <span className="text-sm font-black text-[#0a0a0a] uppercase tracking-wide">
                {data.signal ? data.signal.dominant_reason_category?.split('_')[0] : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendations List */}
      <div className="bg-white border border-[#f3f4f6] rounded-[32px] p-8 flex flex-col gap-6">
        <div className="flex items-center gap-2 border-b border-[#f3f4f6] pb-4">
          <Sparkles className="text-[#2563eb]" size={20} />
          <h3 className="text-[#0a0a0a] text-lg font-extrabold uppercase tracking-tight">AI Prescriptive Action Tasks</h3>
        </div>

        {recommendations.length > 0 ? (
          <div className="space-y-6">
            {recommendations.map((rec: any) => (
              <div key={rec.id || Math.random()} className="border border-[#f3f4f6] rounded-2xl p-6 bg-[#f9fafb] flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(rec.status)}`}>
                      {statusLabel(rec.status)}
                    </span>
                    <h4 className="text-md font-bold text-[#0a0a0a] mt-2 uppercase tracking-tight">{rec.title || 'Action task'}</h4>
                  </div>
                  <span className="tag-badge status-badge-review">ACTION: {actionLabel(rec.action_type).toUpperCase()}</span>
                </div>

                <p className="text-sm text-[#0a0a0a] leading-relaxed">{rec.description || 'No description provided.'}</p>
                <p className="text-xs text-[#22c55e] font-mono font-bold">ESTIMATED IMPACT: {rec.estimated_impact || 'Impact estimate not available.'}</p>

                {/* State controllers */}
                <div className="flex gap-2 mt-2 border-t border-[#f3f4f6] pt-4">
                  <button
                    onClick={() => updateRecStatus(rec.id, 'in_progress')}
                    className="px-4 py-2 bg-white border border-[#f3f4f6] hover:bg-[#f3f4f6] text-xs font-bold text-[#0a0a0a] rounded-lg transition-all"
                  >
                    Mark In Progress
                  </button>
                  <button
                    onClick={() => updateRecStatus(rec.id, 'done')}
                    className="px-4 py-2 bg-[#0a0a0a] text-white hover:bg-zinc-800 text-xs font-bold rounded-lg transition-all"
                  >
                    Mark Completed
                  </button>
                  <button
                    onClick={() => updateRecStatus(rec.id, 'dismissed')}
                    className="px-4 py-2 bg-white text-red-600 border border-red-100 hover:bg-red-50 text-xs font-bold rounded-lg transition-all"
                  >
                    Dismiss Task
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-zinc-400">
            <span className="text-sm block">No recommendation generated. Severity is currently below trigger thresholds.</span>
          </div>
        )}
      </div>

      {/* Semantic Complaint Clusters */}
      <div className="bg-white border border-[#f3f4f6] rounded-[32px] p-8 flex flex-col gap-6">
        <h3 className="text-[#0a0a0a] text-lg font-extrabold uppercase tracking-tight">Audit Comments & Cluster Reps</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.comments.map((item: any, idx: number) => (
            <div key={idx} className="border border-[#f3f4f6] p-6 rounded-2xl flex flex-col justify-between gap-4 bg-white hover:bg-[#f9fafb] transition-all">
              <p className="text-sm text-[#0a0a0a] italic font-semibold">"{item.customer_comment}"</p>
              <div className="flex justify-between items-center text-[10px] font-mono border-t border-[#f3f4f6] pt-3 text-zinc-400">
                <span className="uppercase font-bold text-red-700">TRUE REASON: {item.true_reason_subcategory || item.true_reason_category}</span>
                <span className="uppercase">SENTIMENT: {item.sentiment}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { RotateCcw, Filter, Calendar, Search, ArrowRight, CheckCircle2, AlertTriangle, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { fetchWithAuth } from '../supabaseClient';

const MOCK_RETURNS = [
  { id: 'ret-1', order_id: 'ORD-849302', customer_stated_reason: 'sizing_fit_issue', customer_comment: 'Medium fits like an Extra Small. Sleeves are way too short. Material feels tight.', refund_amount_cents: 2999, return_channel: 'web', carrier: 'FedEx', return_date: '2026-08-28T14:32:00Z', status: 'actioned', product_title: 'Classic Comfort Crewneck Tee', product_sku: 'AP-TEE-101', product_image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200', true_reason_category: 'sizing_fit_issue', true_reason_subcategory: 'runs_small', sentiment: 'negative', confidence: 0.940, extracted_keywords: ['runs small', 'fits like xs', 'sleeves short'], model_used: 'llama-3.1-8b-instant' },
  { id: 'ret-2', order_id: 'ORD-729104', customer_stated_reason: 'defective_or_damaged', customer_comment: 'The zipper pull tab broke in half on the first pull. Returning for a full refund.', refund_amount_cents: 8999, return_channel: 'marketplace', carrier: 'UPS', return_date: '2026-08-28T11:15:00Z', status: 'actioned', product_title: 'TrueWireless ANC Earbuds', product_sku: 'EL-BUD-606', product_image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200', true_reason_category: 'defective_or_damaged', true_reason_subcategory: 'zipper_broke', sentiment: 'negative', confidence: 0.970, extracted_keywords: ['zipper broke', 'tab broke'], model_used: 'llama-3.1-8b-instant' },
  { id: 'ret-3', order_id: 'ORD-291830', customer_stated_reason: 'changed_mind', customer_comment: 'Color is a much darker green than pictured. I wanted moss green, this is forest green.', refund_amount_cents: 5999, return_channel: 'web', carrier: 'USPS', return_date: '2026-08-27T18:04:00Z', status: 'processed', product_title: 'Heavyweight Fleece Hoodie', product_sku: 'AP-HD-303', product_image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200', true_reason_category: 'not_as_described', true_reason_subcategory: 'color_mismatch', sentiment: 'neutral', confidence: 0.890, extracted_keywords: ['color darker', 'not pictured'], model_used: 'llama-3.1-8b-instant' },
  { id: 'ret-4', order_id: 'ORD-548192', customer_stated_reason: 'late_delivery', customer_comment: 'Item was shipped late and took two weeks to arrive. Box was crushed. Decided to buy local.', refund_amount_cents: 2499, return_channel: 'web', carrier: 'DHL', return_date: '2026-08-27T09:40:00Z', status: 'processed', product_title: 'Double-Walled Travel Mug', product_sku: 'HM-MUG-808', product_image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200', true_reason_category: 'late_delivery', true_reason_subcategory: 'delayed_transit', sentiment: 'negative', confidence: 0.950, extracted_keywords: ['shipped late', 'took two weeks', 'box crushed'], model_used: 'llama-3.1-8b-instant' },
  { id: 'ret-5', order_id: 'ORD-102948', customer_stated_reason: 'changed_mind', customer_comment: 'I just found it cheaper elsewhere. Fine item, just overpriced.', refund_amount_cents: 7999, return_channel: 'store', carrier: 'USPS', return_date: '2026-08-26T16:50:00Z', status: 'processed', product_title: 'Premium Stretch Denim Jeans', product_sku: 'AP-JNS-202', product_image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=200', true_reason_category: 'found_cheaper_elsewhere', true_reason_subcategory: 'price_comparison', sentiment: 'neutral', confidence: 0.850, extracted_keywords: ['cheaper elsewhere', 'overpriced'], model_used: 'llama-3.1-8b-instant' }
];

export default function Returns() {
  const [returns, setReturns] = useState<typeof MOCK_RETURNS>(MOCK_RETURNS);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filterReason, setFilterReason] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    async function fetchReturns() {
      try {
        const queryParams = new URLSearchParams();
        if (filterReason) queryParams.append('reason_category', filterReason);
        if (filterStatus) queryParams.append('status', filterStatus);
        
        const response = await fetchWithAuth(`/api/v1/returns?${queryParams.toString()}`);
        if (response.ok) {
          const json = await response.json();
          if (Array.isArray(json)) {
            setReturns(json);
            setIsLive(true);
          }
        }
      } catch (err) {
        console.warn('Backend API offline. Using simulated returns dataset.');
      }
    }
    fetchReturns();
  }, [filterReason, filterStatus]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredReturns = returns.filter((ret) => {
    const query = searchQuery.toLowerCase();
    return (
      ret.order_id.toLowerCase().includes(query) ||
      ret.product_sku.toLowerCase().includes(query) ||
      ret.product_title.toLowerCase().includes(query) ||
      (ret.customer_comment || '').toLowerCase().includes(query)
    );
  });

  const formatReason = (reason: string) => {
    return (reason || '').replace(/_/g, ' ').toUpperCase();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8 w-full">
      <div>
        <span className="tag-badge status-badge-review">Telemetry Stream</span>
        <h1 className="text-3xl font-black text-[#0a0a0a] mt-2 uppercase tracking-tight">Returns Audit Feed</h1>
        <p className="text-xs text-[#666666] mt-1">Real-time log of ingested returns matching physical comments with true reason taxonomy classifications.</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#f3f4f6] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
          <input
            type="text"
            placeholder="Search SKU, Order, Comment..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 border border-[#f3f4f6] hover:border-[#e5e7eb] focus:border-zinc-500 rounded-lg w-full text-xs font-semibold focus:outline-none"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Filter size={14} className="text-[#666666]" />
            <select
              value={filterReason}
              onChange={(e) => setFilterReason(e.target.value)}
              className="px-3 py-2 border border-[#f3f4f6] hover:border-[#e5e7eb] rounded-lg text-xs font-semibold focus:outline-none"
            >
              <option value="">All True Reasons</option>
              <option value="sizing_fit_issue">Sizing Fit Issue</option>
              <option value="defective_or_damaged">Defective/Damaged</option>
              <option value="not_as_described">Not As Described</option>
              <option value="changed_mind">Changed Mind</option>
              <option value="late_delivery">Late Delivery</option>
              <option value="found_cheaper_elsewhere">Found Cheaper Elsewhere</option>
            </select>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-[#f3f4f6] hover:border-[#e5e7eb] rounded-lg text-xs font-semibold focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processed">Processed</option>
            <option value="actioned">Actioned</option>
          </select>
        </div>
      </div>

      {/* Main Table List */}
      <div className="bg-white border border-[#f3f4f6] rounded-[32px] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#f3f4f6] text-[10px] font-bold uppercase tracking-wider text-[#666666] bg-[#f9fafb]">
                <th className="py-4 px-6 w-10"></th>
                <th className="py-4 px-6">Product details</th>
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-6">Stated Reason</th>
                <th className="py-4 px-6">True Reason (AI)</th>
                <th className="py-4 px-6 text-center">Refund</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3f4f6]">
              {filteredReturns.map((ret) => {
                const isExpanded = expandedId === ret.id;
                const matchesClassification = ret.customer_stated_reason === ret.true_reason_category;
                
                return (
                  <React.Fragment key={ret.id}>
                    <tr
                      onClick={() => toggleExpand(ret.id)}
                      className="hover:bg-[#f9fafb] cursor-pointer transition-all"
                    >
                      <td className="py-4 px-6">
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <img src={ret.product_image} alt={ret.product_title} className="w-10 h-10 rounded-lg object-cover border border-[#e5e7eb]" />
                          <div>
                            <span className="text-sm font-bold text-[#0a0a0a] block">{ret.product_title}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">{ret.product_sku}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-mono text-xs text-[#0a0a0a]">{ret.order_id}</td>
                      <td className="py-4 px-6 text-xs font-semibold text-zinc-500 capitalize">{ret.customer_stated_reason?.replace(/_/g, ' ')}</td>
                      <td className="py-4 px-6">
                        <span className="tag-badge font-mono uppercase bg-red-50 text-red-700">
                          {formatReason(ret.true_reason_category)}
                        </span>
                        {!matchesClassification && (
                          <span className="ml-2 inline-flex" title="True reason differs from customer stated reason">
                            ⚠️
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center text-sm font-mono text-[#0a0a0a] font-bold">
                        ${((ret.refund_amount_cents || 0) / 100).toFixed(2)}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`tag-badge uppercase ${
                          ret.status === 'actioned' ? 'status-badge-success' : ret.status === 'processed' ? 'status-badge-review' : 'bg-zinc-100 text-zinc-600'
                        }`}>
                          {ret.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right text-xs text-zinc-400 font-mono">
                        {new Date(ret.return_date).toLocaleDateString()}
                      </td>
                    </tr>

                    {/* Expandable Section */}
                    {isExpanded && (
                      <tr>
                        <td colSpan={8} className="bg-[#f9fafb] p-6 border-t border-b border-[#f3f4f6]">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Stated comment */}
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">Customer Feedback</span>
                              <p className="text-sm text-[#0a0a0a] font-semibold italic bg-white border border-[#f3f4f6] p-4 rounded-xl">
                                "{ret.customer_comment || 'No comment provided'}"
                              </p>
                              <div className="flex items-center gap-4 mt-2 font-mono text-xs text-zinc-400">
                                <span>Carrier: {ret.carrier || 'Unknown'}</span>
                                <span>Channel: {ret.return_channel || 'Web'}</span>
                              </div>
                            </div>

                            {/* AI analysis */}
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">AI Classification Analysis</span>
                              <div className="bg-white border border-[#f3f4f6] p-4 rounded-xl flex flex-col gap-3">
                                <div className="flex justify-between border-b border-[#f3f4f6] pb-2">
                                  <span className="text-xs text-zinc-500">True Reason Category:</span>
                                  <span className="text-xs font-bold text-[#0a0a0a] uppercase">{ret.true_reason_category}</span>
                                </div>
                                <div className="flex justify-between border-b border-[#f3f4f6] pb-2">
                                  <span className="text-xs text-zinc-500">Subcategory / Specifier:</span>
                                  <span className="text-xs font-bold text-[#0a0a0a]">{ret.true_reason_subcategory || 'None'}</span>
                                </div>
                                <div className="flex justify-between border-b border-[#f3f4f6] pb-2">
                                  <span className="text-xs text-zinc-500">Sentiment:</span>
                                  <span className="text-xs font-bold text-[#0a0a0a] uppercase">{ret.sentiment}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-zinc-500">Confidence Score:</span>
                                  <span className="text-xs font-mono font-bold text-[#22c55e]">{(ret.confidence * 100).toFixed(1)}%</span>
                                </div>
                              </div>
                            </div>

                            {/* Keywords and Model details */}
                            <div className="flex flex-col gap-2">
                              <span className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">Keywords & Audit Trail</span>
                              <div className="bg-white border border-[#f3f4f6] p-4 rounded-xl flex flex-col gap-4">
                                <div>
                                  <span className="text-[10px] text-zinc-400 block mb-1">EXTRACTED KEYWORDS</span>
                                  <div className="flex gap-1.5 flex-wrap">
                                    {ret.extracted_keywords && ret.extracted_keywords.length > 0 ? (
                                      ret.extracted_keywords.map(kw => (
                                        <span key={kw} className="tag-badge !text-[9px]">{kw}</span>
                                      ))
                                    ) : (
                                      <span className="text-xs text-zinc-400">None</span>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <span className="text-[10px] text-zinc-400 block">MODEL UTILITY</span>
                                  <span className="text-xs font-mono font-bold text-[#0a0a0a]">{ret.model_used || 'unknown'}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

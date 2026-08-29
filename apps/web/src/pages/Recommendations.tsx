import React, { useEffect, useState } from 'react';
import { Lightbulb, CheckCircle2, TrendingUp, AlertTriangle, Sparkles, FolderOpen, ArrowRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchWithAuth } from '../supabaseClient';

const MOCK_RECS = [
  { id: 'rec-1', product_id: '1', title: 'Revise Sizing Chart & Guide', description: '68% of returns in the last 30 days cite sizing issues, concentrated in the "runs small" category. Recommend revising the sizing guide dimensions, adding a fit comparison banner to the landing card, and adding sizing popups.', action_type: 'size_chart', estimated_impact: 'Could mitigate up to 40% of returns by matching customer fit expectations.', status: 'open', product_title: 'Classic Comfort Crewneck Tee', product_sku: 'AP-TEE-101', product_image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200' },
  { id: 'rec-2', product_id: '4', title: 'AeroGlide Fitting Guide Banner', description: '62% of returns are sizing_fit_issue, reports highlight that shoes run about a half size small. Recommend updating the product title prefix or product card header with a "Fits 1/2 Size Small" note.', action_type: 'size_chart', estimated_impact: 'Could address 50% of return requests within 10 days.', status: 'in_progress', product_title: 'AeroGlide Lightweight Running Shoes', product_sku: 'FT-RUN-404', product_image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200' },
  { id: 'rec-3', product_id: '6', title: 'Flag ANC Earbuds Driver QC Issue', description: '58% of returns are defective_or_damaged. Comments identify that one side has static noise or is completely dead out of the box. Recommend auditing supplier SoundTech Corp.', action_type: 'qc_review', estimated_impact: 'Identifies manufacturing batch faults and stops supplier leak.', status: 'open', product_title: 'TrueWireless ANC Earbuds', product_sku: 'EL-BUD-606', product_image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200' },
  { id: 'rec-4', product_id: '10', title: 'Clarify Waterproofing Specs on Tent', description: 'Customers complain tent leaks during heavy downpours despite listing mentioning waterproof. Recommend clarifying HH water ratings and recommending tarp shields.', action_type: 'update_listing', estimated_impact: 'Prevents expectation mismatch returns.', status: 'done', product_title: 'Pathfinder 3-Person Tent', product_sku: 'OD-TNT-010', product_image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=200' },
  { id: 'rec-5', product_id: '9', title: 'Audit Bamboo Sheets Thread Count', description: 'Buyers feel bamboo sheets are too thin and transparent. Recommend reviewing supplier specs and detailing GSM count on packaging.', action_type: 'supplier_review', estimated_impact: 'Clarifies material thickness in descriptions.', status: 'dismissed', product_title: 'Organic Bamboo Sheet Set', product_sku: 'HM-SHT-909', product_image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200' }
];

export default function Recommendations() {
  const [recs, setRecs] = useState<typeof MOCK_RECS>(MOCK_RECS);
  const [activeTab, setActiveTab] = useState<string>('open');
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    async function fetchRecs() {
      try {
        const response = await fetchWithAuth(`/api/v1/recommendations?status=${activeTab}`);
        if (response.ok) {
          const json = await response.json();
          if (Array.isArray(json)) {
            setRecs(json);
            setIsLive(true);
          }
        }
      } catch (err) {
        console.warn('Backend API offline. Using simulated recommendations ledger.');
      }
    }
    fetchRecs();
  }, [activeTab]);

  const updateStatus = async (id: string, newStatus: string) => {
    // Optimistic UI update
    setRecs(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r) as any);
    
    if (isLive) {
      try {
        await fetchWithAuth(`/api/v1/recommendations/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus })
        });
      } catch (err) {
        console.error('Failed to update status:', err);
      }
    }
  };

  const filteredRecs = isLive 
    ? recs 
    : recs.filter(r => r.status === activeTab);

  const getActionBadgeColor = (actionType: string) => {
    switch (actionType) {
      case 'size_chart': return 'bg-blue-50 text-blue-700';
      case 'qc_review': return 'bg-red-50 text-red-700';
      case 'update_listing': return 'bg-purple-50 text-purple-700';
      case 'supplier_review': return 'bg-yellow-50 text-yellow-700';
      case 'packaging': return 'bg-green-50 text-green-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8 w-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="tag-badge status-badge-review">AI Prescriptions</span>
          <h1 className="text-3xl font-black text-[#0a0a0a] mt-2 uppercase tracking-tight">Active Recommendations</h1>
          <p className="text-xs text-[#666666] mt-1">AI-generated task cards that directly mitigate catalog returns. Complete tasks to preserve revenue.</p>
        </div>
      </div>

      {/* Tabs selectors */}
      <div className="flex gap-2 border-b border-[#f3f4f6] pb-px">
        {['open', 'in_progress', 'done', 'dismissed'].map((status) => (
          <button
            key={status}
            onClick={() => setActiveTab(status)}
            className={`px-6 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === status
                ? 'border-[#0a0a0a] text-[#0a0a0a]'
                : 'border-transparent text-[#666666] hover:text-[#0a0a0a]'
            }`}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Recommendations Cards Grid */}
      {filteredRecs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredRecs.map((rec) => (
            <div key={rec.id} className="bg-white border border-[#f3f4f6] rounded-[32px] p-6 hover:shadow-lg transition-all flex flex-col justify-between h-[340px]">
              <div>
                {/* Header info */}
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <img src={rec.product_image} alt={rec.product_title} className="w-10 h-10 rounded-lg object-cover border border-[#e5e7eb]" />
                    <div>
                      <h4 className="text-xs font-black text-[#0a0a0a] uppercase tracking-tight">{rec.product_title}</h4>
                      <span className="text-[9px] font-mono text-zinc-400 block">{rec.product_sku}</span>
                    </div>
                  </div>
                  <span className={`tag-badge uppercase ${getActionBadgeColor(rec.action_type)}`}>
                    {rec.action_type.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="text-[#0a0a0a] text-md font-extrabold uppercase mt-2">{rec.title}</h3>
                <p className="text-xs text-[#666666] mt-2 leading-relaxed line-clamp-4">{rec.description}</p>
              </div>

              {/* Footer impact & actions */}
              <div className="border-t border-[#f3f4f6] pt-4 mt-4">
                <span className="text-[10px] font-mono font-bold text-[#22c55e] block mb-3">IMPACT: {rec.estimated_impact}</span>
                <div className="flex justify-between items-center gap-2 flex-wrap">
                  <div className="flex gap-1.5">
                    {activeTab !== 'in_progress' && activeTab !== 'done' && (
                      <button
                        onClick={() => updateStatus(rec.id, 'in_progress')}
                        className="px-3 py-1.5 bg-white border border-[#f3f4f6] hover:bg-[#f9fafb] text-[10px] font-bold text-[#0a0a0a] rounded-lg transition-all"
                      >
                        In Progress
                      </button>
                    )}
                    {activeTab !== 'done' && (
                      <button
                        onClick={() => updateStatus(rec.id, 'done')}
                        className="px-3 py-1.5 bg-[#0a0a0a] text-white hover:bg-zinc-800 text-[10px] font-bold rounded-lg transition-all"
                      >
                        Complete
                      </button>
                    )}
                    {activeTab !== 'dismissed' && (
                      <button
                        onClick={() => updateStatus(rec.id, 'dismissed')}
                        className="px-3 py-1.5 bg-white text-red-600 border border-red-50 hover:bg-red-50 text-[10px] font-bold rounded-lg transition-all"
                      >
                        Dismiss
                      </button>
                    )}
                    {activeTab === 'dismissed' && (
                      <button
                        onClick={() => updateStatus(rec.id, 'open')}
                        className="px-3 py-1.5 bg-white border border-[#f3f4f6] hover:bg-[#f9fafb] text-[10px] font-bold text-[#0a0a0a] rounded-lg transition-all"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                  <Link
                    to={`/app/products/${rec.product_id}`}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2563eb] hover:underline"
                  >
                    Audit SKU <ExternalLink size={10} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-[#f3f4f6] rounded-[32px]">
          <FolderOpen size={48} className="text-zinc-300 mx-auto mb-4" />
          <h3 className="text-[#0a0a0a] text-md font-bold uppercase">No tasks found</h3>
          <p className="text-xs text-[#666666] mt-1">There are no recommendation cards with status "{activeTab}" currently.</p>
        </div>
      )}
    </div>
  );
}

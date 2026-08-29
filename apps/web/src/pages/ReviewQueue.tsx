import React, { useEffect, useState } from 'react';
import { fetchWithAuth } from '../supabaseClient';

export default function ReviewQueue() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetchWithAuth('/api/v1/returns/review');
        if (!res.ok) throw new Error('failed');
        const data = await res.json();
        setRows(data);
      } catch {
        setRows([]);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (loading) {
    return <div className="p-8 text-sm">Loading review queue...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-black uppercase tracking-tight text-[#0a0a0a]">AI Review Queue</h1>
      <p className="text-xs text-[#666666] mt-2">Low-confidence classifications requiring human verification.</p>

      <div className="mt-8 bg-white rounded-[28px] border border-[#f3f4f6] p-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-[#666666]">
              <th className="pb-3 pr-4">Order</th>
              <th className="pb-3 pr-4">Product</th>
              <th className="pb-3 pr-4">Reason</th>
              <th className="pb-3 pr-4">Confidence</th>
              <th className="pb-3 pr-4">Comment</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#666666]">No items in review queue.</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t border-[#f3f4f6] align-top">
                  <td className="py-3 pr-4 font-bold text-[#0a0a0a]">{row.order_id}</td>
                  <td className="py-3 pr-4">{row.product_title || row.product_sku}</td>
                  <td className="py-3 pr-4">{row.true_reason_category || 'Unclassified'}</td>
                  <td className="py-3 pr-4">{row.confidence ? Number(row.confidence).toFixed(2) : 'n/a'}</td>
                  <td className="py-3 pr-4 text-[#4b5563] max-w-md">{row.customer_comment || 'No comment provided'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

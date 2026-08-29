import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, TrendingUp, AlertTriangle, ArrowRight, Filter, ShoppingBag } from 'lucide-react';
import { fetchWithAuth } from '../supabaseClient';

const MOCK_PRODUCTS = [
  { id: '1', title: 'Classic Comfort Crewneck Tee', sku: 'AP-TEE-101', category: 'Apparel', price_cents: 2999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200', total_returns: 32, severity_score: 82.4, return_rate: 0.134, trend: 'rising', dominant_reason: 'sizing_fit_issue' },
  { id: '2', title: 'Premium Stretch Denim Jeans', sku: 'AP-JNS-202', category: 'Apparel', price_cents: 7999, supplier: 'BlueFabric Group', image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=200', total_returns: 10, severity_score: 35.2, return_rate: 0.045, trend: 'stable', dominant_reason: 'sizing_fit_issue' },
  { id: '3', title: 'Heavyweight Fleece Hoodie', sku: 'AP-HD-303', category: 'Apparel', price_cents: 5999, supplier: 'TexStyles Co.', image_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200', total_returns: 8, severity_score: 32.1, return_rate: 0.052, trend: 'stable', dominant_reason: 'not_as_described' },
  { id: '4', title: 'AeroGlide Lightweight Running Shoes', sku: 'FT-RUN-404', category: 'Footwear', price_cents: 12999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200', total_returns: 24, severity_score: 75.8, return_rate: 0.112, trend: 'rising', dominant_reason: 'sizing_fit_issue' },
  { id: '5', title: 'Urban Explorer Waterproof Boots', sku: 'FT-BST-505', category: 'Footwear', price_cents: 15999, supplier: 'SprintSports Inc.', image_url: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=200', total_returns: 14, severity_score: 48.6, return_rate: 0.068, trend: 'rising', dominant_reason: 'not_as_described' },
  { id: '6', title: 'TrueWireless Active Noise Cancelling Earbuds', sku: 'EL-BUD-606', category: 'Electronics', price_cents: 8999, supplier: 'SoundTech Corp', image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200', total_returns: 18, severity_score: 68.2, return_rate: 0.098, trend: 'stable', dominant_reason: 'defective_or_damaged' },
  { id: '7', title: 'RapidCharge 100W GaN Wall Adapter', sku: 'EL-CHG-707', category: 'Electronics', price_cents: 3999, supplier: 'VoltLogic Labs', image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=200', total_returns: 6, severity_score: 22.4, return_rate: 0.034, trend: 'falling', dominant_reason: 'defective_or_damaged' },
  { id: '8', title: 'Double-Walled Insulated Travel Mug', sku: 'HM-MUG-808', category: 'Home & Living', price_cents: 2499, supplier: 'EcoVessel Inc', image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200', total_returns: 9, severity_score: 30.5, return_rate: 0.048, trend: 'stable', dominant_reason: 'late_delivery' },
  { id: '9', title: 'Organic Bamboo Bed Sheet Set (Queen)', sku: 'HM-SHT-909', category: 'Home & Living', price_cents: 11999, supplier: 'BambooCotton Ltd', image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200', total_returns: 12, severity_score: 55.4, return_rate: 0.076, trend: 'falling', dominant_reason: 'not_as_described' },
  { id: '10', title: 'Pathfinder 3-Person Waterproof Tent', sku: 'OD-TNT-010', category: 'Outdoors', price_cents: 19999, supplier: 'PeakGear Co', image_url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=200', total_returns: 15, severity_score: 61.5, return_rate: 0.085, trend: 'rising', dominant_reason: 'not_as_described' }
];

export default function Products() {
  const [products, setProducts] = useState<typeof MOCK_PRODUCTS>(MOCK_PRODUCTS);
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetchWithAuth('/api/v1/products');
        if (response.ok) {
          const json = await response.json();
          if (Array.isArray(json)) {
            setProducts(json);
            setIsLive(true);
          }
        }
      } catch (err) {
        console.warn('Backend API offline. Displaying seed simulation products.');
      }
    }
    fetchProducts();
  }, []);

  const categories = Array.from(new Set(products.map(p => p.category)));

  const filteredProducts = products.filter(p => 
    !filterCategory || p.category === filterCategory
  );

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-8 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="tag-badge status-badge-review">Inventory health</span>
          <h1 className="text-3xl font-black text-[#0a0a0a] mt-2 uppercase tracking-tight">Product Risk Ledger</h1>
          <p className="text-xs text-[#666666] mt-1">Catalog analysis prioritizing products by severity thresholds and identifying rising return rate signals.</p>
        </div>

        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[#666666]" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-[#f3f4f6] hover:border-[#e5e7eb] rounded-lg text-xs font-semibold focus:outline-none bg-white"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat || ''}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Layout of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.map((prod) => {
          // Color badge definition
          // Critical (severity >= 60) -> Black badge
          // Review (severity >= 40 or trend === 'rising') -> Blue badge
          // Stable -> Green badge
          let badgeClass = 'status-badge-success';
          let badgeText = 'Stable';
          
          if (prod.severity_score >= 60) {
            badgeClass = 'status-badge-critical';
            badgeText = 'CRITICAL';
          } else if (prod.severity_score >= 40 || prod.trend === 'rising') {
            badgeClass = 'status-badge-review';
            badgeText = 'UNDER REVIEW';
          }

          return (
            <div key={prod.sku} className="bg-white border border-[#f3f4f6] rounded-[32px] p-6 hover:shadow-lg transition-all flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <img src={prod.image_url || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200'} alt={prod.title} className="w-12 h-12 rounded-xl object-cover border border-[#e5e7eb]" />
                    <div>
                      <span className="tag-badge !bg-gray-100 !text-gray-700">{prod.category}</span>
                      <h3 className="text-sm font-extrabold text-[#0a0a0a] tracking-tight mt-1 line-clamp-1">{prod.title}</h3>
                    </div>
                  </div>
                  <span className={`tag-badge ${badgeClass}`}>{badgeText}</span>
                </div>

                {/* Sub info */}
                <div className="grid grid-cols-2 gap-4 border-t border-b border-[#f3f4f6] py-4 my-4 font-mono text-xs">
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">SKU CODE</span>
                    <span className="font-bold text-[#0a0a0a]">{prod.sku}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase tracking-wider">SUPPLIER</span>
                    <span className="font-bold text-[#0a0a0a] line-clamp-1">{prod.supplier}</span>
                  </div>
                </div>

                {/* Stat block */}
                <div className="grid grid-cols-3 gap-2 text-center bg-[#f9fafb] p-3 rounded-2xl mb-4">
                  <div>
                    <span className="text-[9px] text-[#666666] block uppercase tracking-wider">Returns</span>
                    <span className="text-sm font-black text-[#0a0a0a]">{prod.total_returns}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[#666666] block uppercase tracking-wider">Rate</span>
                    <span className="text-sm font-black text-[#0a0a0a]">{(prod.return_rate * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[#666666] block uppercase tracking-wider">Severity</span>
                    <span className="text-sm font-black text-[#0a0a0a]">{prod.severity_score}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Link */}
              <div className="pt-2 border-t border-[#f3f4f6] flex items-center justify-between">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                  DOMINANT: {prod.dominant_reason?.replace(/_/g, ' ')}
                </span>
                <Link
                  to={`/app/products/${prod.id}`}
                  className="flex items-center gap-1 text-xs font-bold text-[#2563eb] hover:underline"
                >
                  Audit Details <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type ReturnReasonCategory =
  | 'defective_or_damaged'
  | 'wrong_item_shipped'
  | 'sizing_fit_issue'
  | 'not_as_described'
  | 'changed_mind'
  | 'found_cheaper_elsewhere'
  | 'late_delivery'
  | 'packaging_damage'
  | 'quality_below_expectation'
  | 'duplicate_order'
  | 'other';

export interface Organization {
  id: string;
  name: string;
  created_at: string;
}

export interface User {
  id: string;
  org_id: string;
  role: 'admin' | 'analyst' | 'viewer';
  created_at: string;
}

export interface Product {
  id: string;
  org_id: string;
  sku: string;
  title: string;
  category: string | null;
  price_cents: number | null;
  supplier: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Return {
  id: string;
  org_id: string;
  product_id: string;
  order_id: string | null;
  customer_id: string | null;
  customer_stated_reason: string | null;
  customer_comment: string | null;
  refund_amount_cents: number | null;
  return_channel: string | null;
  carrier: string | null;
  return_date: string;
  status: 'pending' | 'processed' | 'failed' | 'actioned';
  created_at: string;
}

export interface ReturnAnalysis {
  id: string;
  return_id: string;
  true_reason_category: ReturnReasonCategory;
  true_reason_subcategory: string | null;
  sentiment: 'negative' | 'neutral' | 'mixed';
  confidence: number;
  is_quality_defect: boolean;
  is_sizing_issue: boolean;
  is_expectation_mismatch: boolean;
  is_shipping_issue: boolean;
  extracted_keywords: string[];
  comment_embedding: number[] | null;
  raw_llm_response: any;
  model_used: string;
  created_at: string;
}

export interface ProductReturnSignal {
  id: string;
  org_id: string;
  product_id: string;
  window_start: string;
  window_end: string;
  return_count: number;
  return_rate: number;
  trend: 'rising' | 'stable' | 'falling';
  dominant_reason_category: ReturnReasonCategory | null;
  dominant_reason_share: number | null;
  severity_score: number;
  created_at: string;
}

export interface Recommendation {
  id: string;
  org_id: string;
  product_id: string;
  signal_id: string;
  title: string;
  description: string;
  action_type: 'update_listing' | 'qc_review' | 'size_chart' | 'supplier_review' | 'packaging' | 'other';
  estimated_impact: string;
  status: 'open' | 'in_progress' | 'dismissed' | 'done';
  created_at: string;
}

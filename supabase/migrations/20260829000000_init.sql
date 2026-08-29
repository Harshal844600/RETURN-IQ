-- Enable vector extension
create extension if not exists vector;

-- Organizations (multi-tenant from day one)
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  role text check (role in ('admin','analyst','viewer')) default 'analyst',
  created_at timestamptz default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  sku text not null,
  title text not null,
  category text,
  price_cents integer,
  supplier text,
  image_url text,
  created_at timestamptz default now(),
  unique(org_id, sku)
);

create table if not exists returns (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  order_id text,
  customer_id text,
  customer_stated_reason text,        -- the dropdown reason customer picked
  customer_comment text,               -- free text
  refund_amount_cents integer,
  return_channel text,                 -- 'web','marketplace','store'
  carrier text,
  return_date timestamptz not null,
  status text default 'pending',       -- pending | processed | actioned
  created_at timestamptz default now()
);

-- AI output: one row per return, produced by the AI service
create table if not exists return_analyses (
  id uuid primary key default gen_random_uuid(),
  return_id uuid unique references returns(id) on delete cascade,
  true_reason_category text not null,   -- normalized taxonomy, see §5.1
  true_reason_subcategory text,
  sentiment text,                        -- negative | neutral | mixed
  confidence numeric(4,3),
  is_quality_defect boolean default false,
  is_sizing_issue boolean default false,
  is_expectation_mismatch boolean default false,
  is_shipping_issue boolean default false,
  extracted_keywords text[],
  comment_embedding vector(384),        -- pgvector dimension 384 for sentence-transformers
  raw_llm_response jsonb,                -- full audit trail
  model_used text,
  created_at timestamptz default now()
);

-- Materialized/aggregated patterns, refreshed by a scheduled job
create table if not exists product_return_signals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  window_start date,
  window_end date,
  return_count integer,
  return_rate numeric(6,4),              -- returns / units sold in window
  trend text,                             -- 'rising' | 'stable' | 'falling'
  dominant_reason_category text,
  dominant_reason_share numeric(4,3),
  severity_score numeric(5,2),            -- computed, drives ranking on dashboard
  created_at timestamptz default now()
);

create table if not exists recommendations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  signal_id uuid references product_return_signals(id) on delete cascade,
  title text not null,
  description text not null,
  action_type text,                        -- 'update_listing' | 'qc_review' | 'size_chart' | 'supplier_review' | 'packaging' | 'other'
  estimated_impact text,                    -- qualitative, e.g. "could cut ~18% of sizing returns"
  status text default 'open',               -- open | in_progress | dismissed | done
  created_at timestamptz default now()
);

-- Indexes for query optimization
create index if not exists idx_returns_org_id on returns(org_id);
create index if not exists idx_returns_product_id on returns(product_id);
create index if not exists idx_returns_return_date on returns(return_date desc);
create index if not exists idx_return_analyses_return_id on return_analyses(return_id);
create index if not exists idx_product_return_signals_org_id on product_return_signals(org_id);
create index if not exists idx_recommendations_org_id on recommendations(org_id);


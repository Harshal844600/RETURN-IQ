# ReturnIQ — Autonomous Returns Intelligence & Remediation Engine

<div align="center">

![ReturnIQ Banner](https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80)

**An AI-driven root-cause intelligence and revenue-loss prevention platform for modern e-commerce.**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)](https://python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Groq](https://img.shields.io/badge/Groq-LLM_Inference-f55036)](https://groq.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-336791?logo=postgresql&logoColor=white)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

---

## 📌 Executive Summary

Modern e-commerce merchants lose **up to 30% of their net GMV to product returns**, with most merchants relying on shallow, self-reported customer return checkboxes (*"Didn't like it"*, *"Wrong size"*, *"Defective"*).

**ReturnIQ** is a full-stack, AI-powered intelligence platform that analyzes unstructured customer feedback, maps stated reasons to underlying true root causes, clusters recurring supplier/sizing/manufacturing defects, and generates actionable, ROI-quantified remediation tasks to permanently reduce return rates.

---

## 🏗️ System Architecture

ReturnIQ operates as a modern monorepo powered by microservices communicating via secure REST interfaces, asynchronous event queues, and real-time database webhooks.

```mermaid
flowchart TB
    subgraph ClientLayer ["Client & Presentation Layer (Port 3001)"]
        UI["React 18 + TypeScript + Vite SPA"]
        Dashboard["Executive Dashboard & Charts (Recharts)"]
        AuditView["Product Root-Cause Audit"]
        ActionTasks["AI Prescriptive Remediation Center"]
        ImportWiz["CSV / Ingestion Wizard"]
        UI --> Dashboard
        UI --> AuditView
        UI --> ActionTasks
        UI --> ImportWiz
    end

    subgraph APILayer ["Backend API Gateway (Port 3002)"]
        Express["Express.js + TypeScript REST API"]
        AuthMiddleware["JWT / Supabase Auth Middleware"]
        IngestionHandler["Batch & CSV Ingestion Engine"]
        SignalsEngine["Signals & Anomaly Computation Engine"]
        QueueMgr["BullMQ (Redis) / In-Memory Resilient Queue"]

        Express --> AuthMiddleware
        Express --> IngestionHandler
        Express --> SignalsEngine
        IngestionHandler --> QueueMgr
    end

    subgraph AIService ["AI Intelligence Microservice (Port 5000)"]
        Flask["Flask Microservice API"]
        Stage1["Stage 1: NLP True-Reason Classifier (Groq / LLaMA)"]
        Stage2["Stage 2: Semantic Vector Embedding Generator"]
        Stage3["Stage 3: DBSCAN Complaint Clustering Engine"]
        Stage4["Stage 4: Prescriptive Action Recommendation Generator"]

        Flask --> Stage1
        Flask --> Stage2
        Flask --> Stage3
        Flask --> Stage4
    end

    subgraph DataLayer ["Data & Persistence Layer"]
        SupabaseDB[("PostgreSQL Database (Supabase)")]
        RedisCache[("Redis (BullMQ Queue State)")]
    end

    %% Inter-service connections
    ClientLayer -- "HTTPS / Reverse Proxy (/api)" --> Express
    QueueMgr -- "Async Job Dispatch (Bearer Auth)" --> Flask
    Flask -- "Classification & Embeddings" --> QueueMgr
    SignalsEngine -- "Query & Compute Signals" --> SupabaseDB
    Express -- "Relational Queries & CRUD" --> SupabaseDB
    QueueMgr -. "Queue Backing" .-> RedisCache
```

---

## 🔄 End-to-End Data Flow Pipeline

```mermaid
sequenceDiagram
    autonumber
    actor Merchant as Merchant / Store Admin
    participant Frontend as ReturnIQ Web UI
    participant Backend as Express API Gateway
    participant Queue as Queue Engine (BullMQ)
    participant AI as Python AI Microservice
    participant DB as PostgreSQL (Supabase)

    Merchant->>Frontend: Uploads Returns CSV or Submits Single Return
    Frontend->>Backend: POST /api/v1/returns/bulk-import
    Backend->>DB: Bulk insert raw returns (status: 'pending')
    Backend->>Queue: Push return IDs to processing queue
    Backend-->>Frontend: 202 Accepted (Batch ID & Count)

    loop Asynchronous Processing
        Queue->>Backend: Dequeue Return Job
        Backend->>AI: POST /api/v1/analyze (Stated reason + Comment + Product Metadata)
        AI->>AI: Groq LLaMA classification (True reason, Sentiment, Quality/Sizing flags)
        AI->>AI: Vector embedding generation (Semantic dense representation)
        AI-->>Backend: Return structured JSON analysis
        Backend->>DB: Upsert into return_analyses & update return status ('processed')
        Backend->>Backend: Trigger signals computation for product
        Backend->>AI: POST /api/v1/recommendation (If severity threshold exceeded)
        AI-->>Backend: High-impact remediation task + ROI estimation
        Backend->>DB: Upsert into recommendations & product_signals
    end

    Frontend->>Backend: GET /api/v1/dashboard/summary
    Backend->>DB: Aggregate financial metrics, signals, and top returned SKUs
    Backend-->>Frontend: Real-time Analytics JSON
    Frontend-->>Merchant: Displays Real-time Insights & AI Action Tasks
```

---

## ✨ Key Features

- **🔍 True Root-Cause Intelligence**: Identifies the real reason behind returns by contrasting the customer's stated reason with their unstructured comments (e.g. customer picked *"Changed mind"* but commented *"zipper broke immediately"* $\rightarrow$ **Quality Defect**).
- **📊 Executive Analytics Dashboard**: Real-time tracking of total returns, return rate %, total refunded revenue, high-severity products, and category-level reason distributions.
- **⚡ AI Prescriptive Action Tasks**: Automated, actionable remediation plans (e.g. *"Update Size Guide on SKU-101"*, *"Audit Supplier Batch #4"*), categorized by action type (Listing, Supplier, QA, Sizing) with status tracking (`pending`, `in_progress`, `done`, `dismissed`).
- **🧩 Semantic Complaint Clustering**: DBSCAN-driven unsupervised clustering of customer review feedback to group similar complaints and expose emerging product defects.
- **📁 High-Performance Ingestion**: Fast bulk CSV import engine with schema validation, progress tracking, and resilient background queues.
- **🛡️ Multi-Tenant Organization Isolation**: Built from the ground up for multi-tenant scalability with org-level data scoping and Supabase JWT authentication.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React, React Router 6 |
| **Backend API** | Node.js, Express, TypeScript, pg (node-postgres), BullMQ, Pino Logger, CORS |
| **AI / ML Microservice** | Python 3.13, Flask, Groq API (LLaMA inference), Scikit-Learn (DBSCAN), NumPy |
| **Database & Auth** | PostgreSQL (Supabase), Supabase Auth / Row-Level Security, Redis (Optional) |
| **Monorepo Management** | NPM Workspaces |

---

## 📂 Repository Structure

```
RETURN-IQ/
├── apps/
│   ├── ai-service/             # Python Flask AI & ML Microservice
│   │   ├── app.py              # Microservice entrypoint & route handlers
│   │   ├── classifier.py       # Stage 1: LLM true-reason & sentiment classifier
│   │   ├── cluster.py          # Stage 2 & 3: Embedding & DBSCAN clustering
│   │   ├── recommender.py      # Stage 4: Prescriptive recommendation generator
│   │   ├── requirements.txt    # Python dependencies
│   │   └── tests/              # Python test suite
│   │
│   ├── api/                    # Express.js Backend API
│   │   ├── src/
│   │   │   ├── index.ts        # Express server entry point
│   │   │   ├── routes.ts       # API route controllers (/api/v1/*)
│   │   │   ├── db.ts           # PostgreSQL connection pool & migrations
│   │   │   ├── queue.ts        # BullMQ & resilient in-memory fallback queue
│   │   │   ├── bulkImport.ts   # CSV ingestion processor
│   │   │   ├── seed.ts         # Mock database seeding script
│   │   │   └── types.ts        # TypeScript interfaces & definitions
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── web/                    # React 18 + Vite Frontend Dashboard
│       ├── src/
│       │   ├── pages/          # Dashboard, Products, ProductDetail, Returns, Import, Login
│       │   ├── App.tsx         # Routing & Application Shell
│       │   ├── index.css       # Custom design system & Tailwind tokens
│       │   └── supabaseClient.ts
│       ├── package.json
│       └── vite.config.ts      # Vite config with API reverse proxy
│
├── supabase/
│   └── migrations/             # SQL schema migrations and table definitions
├── package.json                # Monorepo root configuration
└── README.md
```

---

## 🚀 Quickstart Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: v3.10 or higher
- **PostgreSQL**: (or a free Supabase instance)

---

### 1. Clone the Repository

```bash
git clone https://github.com/Harshal844600/RETURN-IQ.git
cd RETURN-IQ
```

---

### 2. Environment Variables Setup

Configure the `.env` files for each workspace:

#### **`apps/api/.env`**
```env
PORT=3002
DATABASE_URL=postgresql://user:password@your-supabase-host:5432/postgres
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key
AI_SERVICE_URL=http://localhost:5000
AI_SERVICE_SECRET=internal-webhook-secret-token
```

#### **`apps/ai-service/.env`**
```env
PORT=5000
GROQ_API_KEY=your_groq_api_key_here
AI_SERVICE_SECRET=internal-webhook-secret-token
DATABASE_URL=postgresql://user:password@your-supabase-host:5432/postgres
```

#### **`apps/web/.env`**
```env
VITE_SUPABASE_URL=https://your-supabase-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

### 3. Install Dependencies

Install all node workspaces and Python requirements with a single command:

```bash
npm install
pip install -r apps/ai-service/requirements.txt
```

---

### 4. Seed Database (Optional)

To populate the database with realistic sample e-commerce products, returns, and simulated feedback:

```bash
npm run seed
```

---

### 5. Run the Services

You can run each service independently in separate terminals:

```bash
# Terminal 1: Backend API (Port 3002)
npm run dev:api

# Terminal 2: Python AI Microservice (Port 5000)
npm run start:ai

# Terminal 3: Frontend Dashboard (Port 3001)
npm run dev:web
```

Once started, open your browser and navigate to:
👉 **`http://localhost:3001`**

---

## 📡 API Reference Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | API gateway health check |
| `GET` | `/api/v1/dashboard/summary` | Aggregate executive KPIs, charts & metrics |
| `GET` | `/api/v1/products` | Paginated product list with return rates & severity |
| `GET` | `/api/v1/products/:id` | Deep product audit, comments & recommendations |
| `GET` | `/api/v1/returns` | Returns log stream with true-reason classification |
| `POST` | `/api/v1/returns/bulk-import` | Ingest returns via CSV with automated AI pipeline |
| `GET` | `/api/v1/recommendations` | Active AI remediation action items |
| `PATCH` | `/api/v1/recommendations/:id` | Update remediation item status (`in_progress`, `done`, `dismissed`) |

---

## 🔒 Security & Best Practices

- **Zero Secret Exposure**: `.gitignore` configured to prevent committing `.env` credentials, API tokens, and temporary artifacts.
- **Inter-Service Authentication**: Internal webhook communication between the Node backend and Python AI microservice is authenticated via shared Bearer secrets.
- **Failover Resiliency**: The background job processor automatically falls back to an in-memory queue if Redis is not running.
- **Embedding Fallback**: If local PyTorch/SentenceTransformers models are unavailable, the AI microservice seamlessly switches to deterministic TF-IDF feature hashing without service interruption.

---

## 👥 Authors & Contribution

Developed with ❤️ for intelligent e-commerce returns management.  
Contributions, issues, and feature requests are welcome!

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

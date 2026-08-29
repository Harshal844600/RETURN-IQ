import { Router, Request, Response, NextFunction } from 'express';
import { pool } from './db';
import { addReturnToQueue, addReturnsToQueueBulk } from './queue';
import { normalizeBulkRows, validateBulkRows } from './bulkImport';
import pino from 'pino';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';

const logger = pino({ name: 'routes' });
export const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';
const AI_SERVICE_SECRET = process.env.AI_SERVICE_SECRET || 'internal-webhook-secret-token';

// Configuration for Signal Computation (Stage 3)
const HAS_SALES_DATA = process.env.HAS_SALES_DATA === 'true' || true; // default true for realistic mock rate
const SEVERITY_THRESHOLD = 40.0;
const WEIGHT_RATE = 0.50;
const WEIGHT_TREND = 0.25;
const WEIGHT_CONCENTRATION = 0.25;

// Middleware to mock or validate JWT token
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // For testing or quick local setup, if no authorization header is passed,
  // we check if we can auto-authenticate to a default organization.
  if (!token) {
    req.user = { id: '00000000-0000-0000-0000-000000000000', org_id: '11111111-1111-1111-1111-111111111111', role: 'admin' };
    return next();
  }

  jwt.verify(token, JWT_SECRET, async (err: any, decoded: any) => {
    if (err) {
      // Gracefully fall back to local dev user if the token is "mock-token"
      if (token === 'mock-token') {
        req.user = { id: '00000000-0000-0000-0000-000000000000', org_id: '11111111-1111-1111-1111-111111111111', role: 'admin' };
        return next();
      }
      return res.status(403).json({ error: 'Invalid auth token' });
    }

    // Decoded contains Supabase user metadata. User ID is sub.
    const userId = decoded.sub;

    try {
      const userRes = await pool.query('SELECT id, org_id, role FROM users WHERE id = $1', [userId]);

      if (userRes.rows.length > 0) {
        req.user = {
          id: userRes.rows[0].id,
          org_id: userRes.rows[0].org_id,
          role: userRes.rows[0].role,
          email: decoded.email
        };
      } else {
        // Auto-provision a new organization and user on first login
        const email = decoded.email || 'google-user@example.com';
        const orgName = email.split('@')[0].toUpperCase() + "'s Org";

        const orgRes = await pool.query(
          'INSERT INTO organizations (name) VALUES ($1) RETURNING id',
          [orgName]
        );
        const newOrgId = orgRes.rows[0].id;

        await pool.query(
          'INSERT INTO users (id, org_id, role) VALUES ($1, $2, $3)',
          [userId, newOrgId, 'admin']
        );

        req.user = {
          id: userId,
          org_id: newOrgId,
          role: 'admin',
          email: email
        };

        // Seed default products for new organization so dashboard is not empty
        await pool.query(
          `INSERT INTO products (org_id, sku, title, category, price_cents, supplier, image_url) VALUES 
           ($1, 'AP-TEE-101', 'Classic Comfort Crewneck Tee', 'Apparel', 2999, 'TeeFactory', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=200'),
           ($1, 'FT-RUN-404', 'AeroGlide Lightweight Running Shoes', 'Footwear', 12999, 'ShoeCorp', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200')`,
          [newOrgId]
        );
      }
      next();
    } catch (dbErr) {
      console.error('Database authentication mapping failed:', dbErr);
      return res.status(500).json({ error: 'Database error mapping user token' });
    }
  });
}

// Extend Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        org_id: string;
        role: string;
        email?: string;
      };
    }
  }
}

// Internal token checker for webhook service-to-service communication
function authenticateService(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token || token !== AI_SERVICE_SECRET) {
    return res.status(401).json({ error: 'Unauthorized service communication' });
  }
  next();
}

// ----------------------------------------------------
// RETURNS ENDPOINTS
// ----------------------------------------------------

// POST /returns - Create a single return
router.post('/returns', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const {
    product_id,
    order_id,
    customer_id,
    customer_stated_reason,
    customer_comment,
    refund_amount_cents,
    return_channel,
    carrier,
    return_date
  } = req.body;

  if (!product_id || !return_date) {
    return res.status(400).json({ error: 'product_id and return_date are required' });
  }

  try {
    const insertResult = await pool.query(
      `INSERT INTO returns (
        org_id, product_id, order_id, customer_id, customer_stated_reason,
        customer_comment, refund_amount_cents, return_channel, carrier, return_date, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')
      RETURNING *`,
      [
        orgId,
        product_id,
        order_id || null,
        customer_id || null,
        customer_stated_reason || null,
        customer_comment || null,
        refund_amount_cents || 0,
        return_channel || 'web',
        carrier || null,
        return_date
      ]
    );

    const newReturn = insertResult.rows[0];
    await addReturnToQueue(newReturn.id, orgId);

    res.status(201).json(newReturn);
  } catch (error: any) {
    logger.error('Error creating return:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /returns/bulk - High-Speed Bulk Import
router.post('/returns/bulk', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { rows } = req.body;

  if (!Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: 'rows must be a non-empty array' });
  }

  if (rows.length > 10000) {
    return res.status(400).json({ error: 'CSV import cap is 10000 rows per request for production reliability.' });
  }

  try {
    const validation = validateBulkRows(rows);
    const validRows = validation.rows;

    if (validRows.length === 0) {
      return res.status(400).json({
        error: 'No valid rows found. Include a SKU or product_id for each row.',
        invalid_rows: validation.invalidRows
      });
    }

    // ⚡ 1. BULK PRODUCT RESOLUTION: Resolve all SKUs in 1-2 batch queries
    const skusToLookup = Array.from(new Set(
      validRows.map(r => (r.sku ? String(r.sku).trim() : null)).filter(Boolean)
    )) as string[];

    const skuToProductIdMap = new Map<string, string>();

    if (skusToLookup.length > 0) {
      // Find existing products for this org
      const existingRes = await pool.query(
        `SELECT id, sku FROM products WHERE org_id = $1 AND sku = ANY($2)`,
        [orgId, skusToLookup]
      );
      for (const row of existingRes.rows) {
        skuToProductIdMap.set(row.sku, row.id);
      }

      // Auto-insert any missing SKUs in bulk
      const missingSkus = skusToLookup.filter(sku => !skuToProductIdMap.has(sku));
      if (missingSkus.length > 0) {
        for (const missingSku of missingSkus) {
          const sampleRow = validRows.find(r => r.sku === missingSku);
          const insertRes = await pool.query(
            `INSERT INTO products (org_id, sku, title, category, price_cents, supplier)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (org_id, sku) DO UPDATE SET title = EXCLUDED.title
             RETURNING id, sku`,
            [
              orgId,
              missingSku,
              sampleRow?.product_title || `SKU-${missingSku}`,
              sampleRow?.category || 'General',
              Number(sampleRow?.price_cents ?? 5000) || 5000,
              sampleRow?.supplier || 'Supplier X'
            ]
          );
          if (insertRes.rows[0]) {
            skuToProductIdMap.set(insertRes.rows[0].sku, insertRes.rows[0].id);
          }
        }
      }
    }

    // ⚡ 2. BATCH MULTI-ROW INSERT FOR RETURNS (Chunks of 250)
    const CHUNK_SIZE = 250;
    const jobIds: string[] = [];

    await pool.query('BEGIN');

    for (let i = 0; i < validRows.length; i += CHUNK_SIZE) {
      const chunk = validRows.slice(i, i + CHUNK_SIZE);
      const valueTuples: string[] = [];
      const params: any[] = [orgId];
      let paramIdx = 2;

      for (const row of chunk) {
        const productId = row.product_id || (row.sku ? skuToProductIdMap.get(String(row.sku).trim()) : null);
        if (!productId) continue;

        const p1 = paramIdx++;
        const p2 = paramIdx++;
        const p3 = paramIdx++;
        const p4 = paramIdx++;
        const p5 = paramIdx++;
        const p6 = paramIdx++;
        const p7 = paramIdx++;
        const p8 = paramIdx++;
        const p9 = paramIdx++;

        params.push(
          productId,
          row.order_id || null,
          row.customer_id || null,
          row.customer_stated_reason || null,
          row.customer_comment || null,
          Number(row.refund_amount_cents ?? 0) || 0,
          row.return_channel || 'web',
          row.carrier || null,
          row.return_date || new Date().toISOString()
        );

        valueTuples.push(`($1, $${p1}, $${p2}, $${p3}, $${p4}, $${p5}, $${p6}, $${p7}, $${p8}, $${p9}, 'pending')`);
      }

      if (valueTuples.length > 0) {
        const insertQuery = `
          INSERT INTO returns (
            org_id, product_id, order_id, customer_id, customer_stated_reason,
            customer_comment, refund_amount_cents, return_channel, carrier, return_date, status
          ) VALUES ${valueTuples.join(', ')}
          RETURNING id
        `;
        const insertResult = await pool.query(insertQuery, params);
        for (const r of insertResult.rows) {
          jobIds.push(r.id);
        }
      }
    }

    await pool.query('COMMIT');

    // ⚡ 3. ASYNC BULK ENQUEUE TO CONCURRENT WORKER POOL
    const queueItems = jobIds.map(id => ({ returnId: id, orgId }));
    await addReturnsToQueueBulk(queueItems);

    res.status(202).json({
      message: `Enqueued ${jobIds.length} returns for high-speed AI processing.`,
      processing_count: jobIds.length,
      skipped_rows: validation.invalidRows.length,
      accepted_rows: validation.validRowCount
    });
  } catch (error: any) {
    await pool.query('ROLLBACK').catch(() => {});
    logger.error('Bulk import failed:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /returns - List and filter
router.get('/returns', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { product_id, reason_category, status, start_date, end_date } = req.query;

  let queryText = `
    SELECT r.*, p.title as product_title, p.sku as product_sku, p.image_url as product_image,
           ra.true_reason_category, ra.true_reason_subcategory, ra.sentiment, ra.confidence, ra.extracted_keywords
    FROM returns r
    JOIN products p ON r.product_id = p.id
    LEFT JOIN return_analyses ra ON r.id = ra.return_id
    WHERE r.org_id = $1
  `;
  const params: any[] = [orgId];

  let pCount = 2;
  if (product_id) {
    queryText += ` AND r.product_id = $${pCount++}`;
    params.push(product_id);
  }
  if (status) {
    queryText += ` AND r.status = $${pCount++}`;
    params.push(status);
  }
  if (reason_category) {
    queryText += ` AND ra.true_reason_category = $${pCount++}`;
    params.push(reason_category);
  }
  if (start_date) {
    queryText += ` AND r.return_date >= $${pCount++}`;
    params.push(start_date);
  }
  if (end_date) {
    queryText += ` AND r.return_date <= $${pCount++}`;
    params.push(end_date);
  }

  queryText += ` ORDER BY r.return_date DESC LIMIT 200`;

  try {
    const result = await pool.query(queryText, params);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /returns/:id - Single return details
router.get('/returns/:id', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT r.*, p.title as product_title, p.sku as product_sku, p.category as product_category, p.image_url as product_image,
              ra.true_reason_category, ra.true_reason_subcategory, ra.sentiment, ra.confidence, 
              ra.is_quality_defect, ra.is_sizing_issue, ra.is_expectation_mismatch, ra.is_shipping_issue,
              ra.extracted_keywords, ra.model_used, ra.created_at as analyzed_at
       FROM returns r
       JOIN products p ON r.product_id = p.id
       LEFT JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.id = $1 AND r.org_id = $2`,
      [id, orgId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Return record not found' });
    }
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// PRODUCTS ENDPOINTS
// ----------------------------------------------------

// GET /products - List products with rollup stats
router.get('/products', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;

  try {
    const query = `
      SELECT p.*,
             COUNT(r.id) as total_returns,
             COALESCE((SELECT severity_score FROM product_return_signals WHERE product_id = p.id ORDER BY created_at DESC LIMIT 1), 0) as severity_score,
             COALESCE((SELECT return_rate FROM product_return_signals WHERE product_id = p.id ORDER BY created_at DESC LIMIT 1), 0) as return_rate,
             COALESCE((SELECT trend FROM product_return_signals WHERE product_id = p.id ORDER BY created_at DESC LIMIT 1), 'stable') as trend,
             (SELECT true_reason_category FROM return_analyses ra JOIN returns ret ON ra.return_id = ret.id WHERE ret.product_id = p.id GROUP BY true_reason_category ORDER BY COUNT(*) DESC LIMIT 1) as dominant_reason
      FROM products p
      LEFT JOIN returns r ON p.id = r.product_id AND r.org_id = p.org_id
      WHERE p.org_id = $1
      GROUP BY p.id
      ORDER BY severity_score DESC, total_returns DESC
    `;

    const result = await pool.query(query, [orgId]);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /products/:id - Detail view
router.get('/products/:id', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { id } = req.params;

  try {
    // 1. Product info
    const productRes = await pool.query(
      `SELECT * FROM products WHERE id = $1 AND org_id = $2`,
      [id, orgId]
    );

    if (productRes.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const product = productRes.rows[0];

    // 2. Returns statistics
    const statsRes = await pool.query(
      `SELECT COUNT(*) as total_returns,
              SUM(refund_amount_cents) as total_refunded_cents
       FROM returns
       WHERE product_id = $1 AND org_id = $2`,
      [id, orgId]
    );
    const stats = statsRes.rows[0];

    // 3. Dominant reasons chart rollup
    const reasonsRes = await pool.query(
      `SELECT ra.true_reason_category, COUNT(*) as count
       FROM returns r
       JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.product_id = $1 AND r.org_id = $2
       GROUP BY ra.true_reason_category
       ORDER BY count DESC`,
      [id, orgId]
    );

    // 4. Latest signal
    const signalRes = await pool.query(
      `SELECT * FROM product_return_signals 
       WHERE product_id = $1 AND org_id = $2 
       ORDER BY created_at DESC LIMIT 1`,
      [id, orgId]
    );
    const signal = signalRes.rows[0] || null;

    // 5. Recommendations
    const recsRes = await pool.query(
      `SELECT * FROM recommendations 
       WHERE product_id = $1 AND org_id = $2 
       ORDER BY created_at DESC`,
      [id, orgId]
    );

    // 6. Return History (last 6 months rollup for chart)
    const historyRes = await pool.query(
      `SELECT to_char(return_date, 'YYYY-MM') as month, COUNT(*) as count
       FROM returns
       WHERE product_id = $1 AND org_id = $2 AND return_date >= NOW() - INTERVAL '6 months'
       GROUP BY month
       ORDER BY month ASC`,
      [id, orgId]
    );

    // 7. Comments & clusters
    const commentsRes = await pool.query(
      `SELECT r.customer_comment, ra.true_reason_category, ra.true_reason_subcategory, ra.sentiment
       FROM returns r
       JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.product_id = $1 AND r.org_id = $2 AND r.customer_comment IS NOT NULL AND r.customer_comment != ''
       LIMIT 10`,
      [id, orgId]
    );

    res.json({
      product,
      stats: {
        total_returns: parseInt(stats.total_returns || '0', 10),
        total_refunded_cents: parseInt(stats.total_refunded_cents || '0', 10)
      },
      signal,
      reasons: reasonsRes.rows,
      recommendations: recsRes.rows,
      history: historyRes.rows,
      comments: commentsRes.rows
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// SIGNALS ENDPOINTS
// ----------------------------------------------------

// GET /signals - List product return signals
router.get('/signals', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;

  try {
    const result = await pool.query(
      `SELECT s.*, p.title as product_title, p.sku as product_sku, p.category as product_category
       FROM product_return_signals s
       JOIN products p ON s.product_id = p.id
       WHERE s.org_id = $1
       ORDER BY s.severity_score DESC, s.created_at DESC`,
      [orgId]
    );
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /signals/:id - Get details of a single signal
router.get('/signals/:id', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT s.*, p.title as product_title, p.sku as product_sku
       FROM product_return_signals s
       JOIN products p ON s.product_id = p.id
       WHERE s.id = $1 AND s.org_id = $2`,
      [id, orgId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Signal not found' });
    }
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// REVIEW QUEUE ENDPOINT
// ----------------------------------------------------

router.get('/returns/review', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;

  try {
    const result = await pool.query(
      `SELECT r.id, r.order_id, r.customer_comment, r.status, r.refund_amount_cents,
              p.title as product_title, p.sku as product_sku,
              ra.true_reason_category, ra.confidence, ra.sentiment
       FROM returns r
       JOIN products p ON p.id = r.product_id
       LEFT JOIN return_analyses ra ON ra.return_id = r.id
       WHERE r.org_id = $1 AND (r.status = 'needs_review' OR (ra.confidence IS NOT NULL AND ra.confidence < 0.7))
       ORDER BY r.created_at DESC
       LIMIT 100`,
      [orgId]
    );

    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// RECOMMENDATIONS ENDPOINTS
// ----------------------------------------------------

// GET /recommendations - List recommendations
router.get('/recommendations', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { status, product_id } = req.query;

  let queryText = `
    SELECT r.*, p.title as product_title, p.sku as product_sku, p.category as product_category, p.image_url as product_image
    FROM recommendations r
    JOIN products p ON r.product_id = p.id
    WHERE r.org_id = $1
  `;
  const params: any[] = [orgId];
  let pCount = 2;

  if (status) {
    queryText += ` AND r.status = $${pCount++}`;
    params.push(status);
  }
  if (product_id) {
    queryText += ` AND r.product_id = $${pCount++}`;
    params.push(product_id);
  }

  queryText += ` ORDER BY r.created_at DESC`;

  try {
    const result = await pool.query(queryText, params);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /recommendations/:id - Update status
router.patch('/recommendations/:id', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['open', 'in_progress', 'dismissed', 'done'].includes(status)) {
    return res.status(400).json({ error: 'Invalid recommendation status' });
  }

  try {
    const result = await pool.query(
      `UPDATE recommendations
       SET status = $1
       WHERE id = $2 AND org_id = $3
       RETURNING *`,
      [status, id, orgId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Recommendation not found or access denied' });
    }

    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// DASHBOARD SUMMARY ENDPOINT
// ----------------------------------------------------

// GET /dashboard/summary
router.get('/dashboard/summary', authenticateToken, async (req: Request, res: Response) => {
  const orgId = req.user!.org_id;
  const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;

  try {
    const totalReturnsRes = await pool.query(
      `SELECT COUNT(*) as count FROM returns 
       WHERE org_id = $1 AND return_date >= NOW() - make_interval(days => $2)`,
      [orgId, days]
    );
    const totalReturns = parseInt(totalReturnsRes.rows[0].count || '0', 10);

    const refundsRes = await pool.query(
      `SELECT SUM(refund_amount_cents) as total FROM returns 
       WHERE org_id = $1 AND return_date >= NOW() - make_interval(days => $2)`,
      [orgId, days]
    );
    const totalRefundedCents = parseInt(refundsRes.rows[0].total || '0', 10);

    const reviewQueueRes = await pool.query(
      `SELECT COUNT(*) as count FROM returns r
       LEFT JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.org_id = $1 AND r.return_date >= NOW() - make_interval(days => $2)
         AND (r.status = 'needs_review' OR (ra.confidence IS NOT NULL AND ra.confidence < 0.7))`,
      [orgId, days]
    );
    const reviewQueueCount = parseInt(reviewQueueRes.rows[0].count || '0', 10);

    const revenueAtRiskRes = await pool.query(
      `SELECT COALESCE(SUM(refund_amount_cents),0) as total FROM returns
       WHERE org_id = $1 AND return_date >= NOW() - make_interval(days => $2)
         AND status IN ('pending', 'needs_review', 'processed')`,
      [orgId, days]
    );
    const revenueAtRiskCents = parseInt(revenueAtRiskRes.rows[0].total || '0', 10);

    const returnsAllTimeRes = await pool.query(
      `SELECT COUNT(*) as count FROM returns WHERE org_id = $1`, [orgId]
    );
    const returnsAllTime = parseInt(returnsAllTimeRes.rows[0].count || '0', 10);
    const estimatedSales = returnsAllTime * 20 || 1000;
    const returnRate = estimatedSales > 0 ? (totalReturns / estimatedSales) : 0;

    const openRecommendationsRes = await pool.query(
      `SELECT COUNT(*) as count FROM recommendations WHERE org_id = $1 AND status = 'open'`,
      [orgId]
    );
    const openRecsCount = parseInt(openRecommendationsRes.rows[0].count || '0', 10);

    const categoryBreakdownRes = await pool.query(
      `SELECT ra.true_reason_category, COUNT(*) as count
       FROM returns r
       JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.org_id = $1 AND r.return_date >= NOW() - make_interval(days => $2)
       GROUP BY ra.true_reason_category
       ORDER BY count DESC`,
      [orgId, days]
    );

    // 6. Top 5 problem products (highest severity signals)
    const problemProductsRes = await pool.query(
      `SELECT p.id, p.title, p.sku, p.category, p.price_cents, p.image_url,
              COALESCE(s.severity_score, 0) as severity_score,
              COALESCE(s.return_rate, 0) as return_rate,
              COALESCE(s.trend, 'stable') as trend,
              COALESCE(s.return_count, 0) as return_count
       FROM products p
       LEFT JOIN (
         SELECT DISTINCT ON (product_id) * FROM product_return_signals 
         WHERE org_id = $1 
         ORDER BY product_id, created_at DESC
       ) s ON p.id = s.product_id
       WHERE p.org_id = $1
       ORDER BY severity_score DESC, return_count DESC
       LIMIT 5`,
      [orgId]
    );

    // 7. Recent returns feed
    const recentFeedRes = await pool.query(
      `SELECT r.id, r.order_id, r.return_date, r.customer_comment, p.title as product_title, p.sku as product_sku,
              ra.true_reason_category, ra.sentiment
       FROM returns r
       JOIN products p ON r.product_id = p.id
       LEFT JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.org_id = $1
       ORDER BY r.return_date DESC
       LIMIT 5`,
      [orgId]
    );

    res.json({
      kpis: {
        total_returns: totalReturns,
        total_refunded_cents: totalRefundedCents,
        revenue_at_risk_cents: revenueAtRiskCents,
        review_queue_count: reviewQueueCount,
        return_rate: parseFloat(returnRate.toFixed(4)),
        open_recommendations: openRecsCount
      },
      category_breakdown: categoryBreakdownRes.rows,
      top_products: problemProductsRes.rows,
      recent_returns: recentFeedRes.rows
    });
  } catch (error: any) {
    logger.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// WEBHOOKS (AI-SERVICE CALLBACK)
// ----------------------------------------------------

// POST /webhooks/ai-service
router.post('/webhooks/ai-service', authenticateService, async (req: Request, res: Response) => {
  const { return_id, org_id } = req.body;

  if (!return_id || !org_id) {
    return res.status(400).json({ error: 'return_id and org_id are required' });
  }

  try {
    logger.info(`Received webhook processing request for return ${return_id}`);

    // Update return status to 'processed'
    await pool.query(
      `UPDATE returns SET status = 'processed' WHERE id = $1 AND org_id = $2`,
      [return_id, org_id]
    );

    // Fetch the product_id for this return
    const prodResult = await pool.query(
      `SELECT product_id FROM returns WHERE id = $1`, [return_id]
    );
    if (prodResult.rows.length === 0) {
      return res.json({ success: true, message: 'Return not found' });
    }
    const productId = prodResult.rows[0].product_id;

    // --- STAGE 3: SIGNAL COMPUTATION ---
    // Recalculate signal values over the rolling 30-day window
    const windowStart = new Date();
    windowStart.setDate(windowStart.getDate() - 30);
    const windowStartStr = windowStart.toISOString().split('T')[0];
    const windowEndStr = new Date().toISOString().split('T')[0];

    // Compute returns count in window
    const returnCountRes = await pool.query(
      `SELECT COUNT(*) as count FROM returns 
       WHERE product_id = $1 AND org_id = $2 AND return_date >= $3`,
      [productId, org_id, windowStartStr]
    );
    const returnCount = parseInt(returnCountRes.rows[0].count || '0', 10);

    // Calculate return rate. Assume standard mock baseline of 200 units sold if HAS_SALES_DATA is enabled but no units sold database.
    const unitsSold = 200; 
    const returnRate = returnCount / unitsSold;

    // Calculate trend: compare return count in last 15 days vs prior 15 days
    const midpoint = new Date();
    midpoint.setDate(midpoint.getDate() - 15);
    const midpointStr = midpoint.toISOString().split('T')[0];

    const currentPeriodRes = await pool.query(
      `SELECT COUNT(*) as count FROM returns 
       WHERE product_id = $1 AND org_id = $2 AND return_date >= $3`,
      [productId, org_id, midpointStr]
    );
    const priorPeriodRes = await pool.query(
      `SELECT COUNT(*) as count FROM returns 
       WHERE product_id = $1 AND org_id = $2 AND return_date >= $3 AND return_date < $4`,
      [productId, org_id, windowStartStr, midpointStr]
    );
    const currentCount = parseInt(currentPeriodRes.rows[0].count || '0', 10);
    const priorCount = parseInt(priorPeriodRes.rows[0].count || '0', 10);

    let trend: 'rising' | 'stable' | 'falling' = 'stable';
    if (currentCount > priorCount + 2) {
      trend = 'rising';
    } else if (currentCount < priorCount - 2) {
      trend = 'falling';
    }

    // Determine dominant reason and its concentration share
    const reasonGroupsRes = await pool.query(
      `SELECT ra.true_reason_category, COUNT(*) as count
       FROM returns r
       JOIN return_analyses ra ON r.id = ra.return_id
       WHERE r.product_id = $1 AND r.org_id = $2 AND r.return_date >= $3
       GROUP BY ra.true_reason_category
       ORDER BY count DESC`,
      [productId, org_id, windowStartStr]
    );

    let dominantReason = 'other';
    let dominantShare = 0;
    if (reasonGroupsRes.rows.length > 0) {
      dominantReason = reasonGroupsRes.rows[0].true_reason_category;
      dominantShare = parseInt(reasonGroupsRes.rows[0].count, 10) / returnCount;
    }

    // Compute severity score (0 to 100)
    // Severity = returnRateScore (max 50) + trendScore (max 25) + concentrationScore (max 25)
    const rateNorm = Math.min((returnRate / 0.15) * 50, 50); // Normalized return rate where 15% return rate gets maximum score
    const trendNorm = trend === 'rising' ? 25 : trend === 'stable' ? 10 : 0;
    const concNorm = dominantShare * 25;
    const severityScore = parseFloat((rateNorm * WEIGHT_RATE + trendNorm * WEIGHT_TREND + concNorm * WEIGHT_CONCENTRATION).toFixed(2));

    // Save or update signal
    const signalRes = await pool.query(
      `INSERT INTO product_return_signals (
        org_id, product_id, window_start, window_end, return_count, return_rate, 
        trend, dominant_reason_category, dominant_reason_share, severity_score
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [org_id, productId, windowStartStr, windowEndStr, returnCount, returnRate, trend, dominantReason, dominantShare, severityScore]
    );
    const newSignal = signalRes.rows[0];

    logger.info(`Computed Signal for product ${productId}: Severity=${severityScore}, Trend=${trend}, Count=${returnCount}`);

    // --- STAGE 4: RECOMMENDATION GENERATION ---
    // If severity crosses the threshold, invoke recommendation builder
    if (severityScore >= SEVERITY_THRESHOLD) {
      logger.info(`Severity score ${severityScore} crosses threshold ${SEVERITY_THRESHOLD}. Generating product recommendation.`);
      
      // Fetch product info
      const prodRes = await pool.query(`SELECT title, category, sku FROM products WHERE id = $1`, [productId]);
      const product = prodRes.rows[0];

      // Fetch representative comments
      const commentRes = await pool.query(
        `SELECT customer_comment FROM returns r
         JOIN return_analyses ra ON r.id = ra.return_id
         WHERE r.product_id = $1 AND r.customer_comment IS NOT NULL AND r.customer_comment != ''
         LIMIT 5`,
        [productId]
      );
      const comments = commentRes.rows.map(r => r.customer_comment);

      try {
        const aiResponse = await axios.post(`${AI_SERVICE_URL}/api/v1/recommendation`, {
          product_title: product.title,
          product_category: product.category,
          product_sku: product.sku,
          dominant_reason: dominantReason,
          severity_score: severityScore,
          comments: comments
        }, {
          headers: { 'Authorization': `Bearer ${AI_SERVICE_SECRET}` }
        });

        const recommendation = aiResponse.data;

        // Save recommendation
        await pool.query(
          `INSERT INTO recommendations (
            org_id, product_id, signal_id, title, description, action_type, estimated_impact, status
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'open')`,
          [
            org_id,
            productId,
            newSignal.id,
            recommendation.title,
            recommendation.description,
            recommendation.action_type || 'other',
            recommendation.estimated_impact || 'Moderate impact',
          ]
        );
        
        logger.info(`Successfully created recommendation for product: ${product.title}`);

        // Update return status to 'actioned'
        await pool.query(`UPDATE returns SET status = 'actioned' WHERE id = $1`, [return_id]);
      } catch (err: any) {
        logger.error('Failed to generate recommendation via AI service:', err.message);
      }
    }

    res.json({ success: true });
  } catch (error: any) {
    logger.error(`Webhook processing failed for return ${return_id}:`, error);
    res.status(500).json({ error: error.message });
  }
});

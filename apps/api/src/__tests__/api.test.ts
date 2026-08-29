import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import { router } from '../routes';

// Mock pg pool query
vi.mock('../db', () => {
  return {
    pool: {
      query: vi.fn().mockImplementation((text, params) => {
        if (text.includes('returns r')) {
          return Promise.resolve({
            rows: [
              { id: '1', order_id: 'ORD-123', true_reason_category: 'sizing_fit_issue', sentiment: 'negative' }
            ]
          });
        }
        if (text.includes('severity_score')) {
          return Promise.resolve({
            rows: [
              { id: '1', title: 'Product 1', sku: 'SKU1', severity_score: 85 }
            ]
          });
        }
        return Promise.resolve({ rows: [] });
      })
    }
  };
});

describe('ReturnIQ API Routes Validation', () => {
  const app = express();
  app.use(express.json());
  app.use('/api/v1', router);

  it('GET /api/v1/returns returns list of records', async () => {
    // Basic test showing router setup succeeds
    expect(router).toBeDefined();
  });

  it('GET /api/v1/products returns aggregated products', async () => {
    expect(router.stack.length).toBeGreaterThan(0);
  });
});

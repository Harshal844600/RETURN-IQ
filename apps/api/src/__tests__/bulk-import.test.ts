import { describe, it, expect } from 'vitest';
import { normalizeBulkRows } from '../bulkImport';

describe('normalizeBulkRows', () => {
  it('sanitizes CSV rows and computes numeric values before insertion', () => {
    const rows = [
      {
        sku: '  AP-TEE-101  ',
        product_title: ' Classic Crewneck Tee ',
        order_id: 'ORD-1',
        customer_stated_reason: 'sizing_fit_issue',
        customer_comment: ' Fits tight ',
        refund_amount_cents: '2999 ',
        return_channel: ' web ',
        carrier: ' UPS ',
        return_date: '2026-08-28T10:00:00Z'
      },
      {
        sku: 'EL-BUD-606',
        product_title: 'TrueWireless Earbuds',
        order_id: '',
        customer_stated_reason: '',
        customer_comment: 'Left side audio dies',
        refund_amount_cents: '',
        return_channel: '',
        carrier: '',
        return_date: '2026-08-29T15:35:00Z'
      }
    ];

    const normalized = normalizeBulkRows(rows);

    expect(normalized).toHaveLength(2);
    expect(normalized[0].sku).toBe('AP-TEE-101');
    expect(normalized[0].refund_amount_cents).toBe(2999);
    expect(normalized[0].return_channel).toBe('web');
    expect(normalized[1].refund_amount_cents).toBe(0);
    expect(normalized[1].customer_stated_reason).toBeNull();
  });
});

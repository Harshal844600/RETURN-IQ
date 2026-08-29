export type BulkImportRow = Record<string, any>;

export function normalizeBulkRows(rows: BulkImportRow[]) {
  return (rows || [])
    .filter((row) => row && typeof row === 'object')
    .map((row) => {
      const normalized: BulkImportRow = {};

      for (const [key, value] of Object.entries(row)) {
        const cleanKey = String(key).trim();
        let cleanValue: any = value;

        if (typeof cleanValue === 'string') {
          cleanValue = cleanValue.trim();
          if (cleanValue === '') {
            cleanValue = null;
          }
        }

        if (cleanKey === 'refund_amount_cents' || cleanKey === 'price_cents') {
          const numeric = Number(cleanValue ?? 0);
          cleanValue = Number.isFinite(numeric) ? numeric : 0;
        }

        normalized[cleanKey] = cleanValue;
      }

      normalized.sku = normalized.sku ? String(normalized.sku).trim() : null;
      normalized.product_title = normalized.product_title ? String(normalized.product_title).trim() : null;
      normalized.order_id = normalized.order_id ? String(normalized.order_id).trim() : null;
      normalized.customer_stated_reason = normalized.customer_stated_reason ? String(normalized.customer_stated_reason).trim() : null;
      normalized.customer_comment = normalized.customer_comment ? String(normalized.customer_comment).trim() : null;
      normalized.return_channel = normalized.return_channel ? String(normalized.return_channel).trim().toLowerCase() : 'web';
      normalized.carrier = normalized.carrier ? String(normalized.carrier).trim() : null;
      normalized.refund_amount_cents = Number(normalized.refund_amount_cents ?? 0) || 0;
      normalized.return_date = normalized.return_date || new Date().toISOString();

      return normalized;
    });
}

export function validateBulkRows(rows: BulkImportRow[]) {
  const normalizedRows = normalizeBulkRows(rows);
  const validRows: BulkImportRow[] = [];
  const seen = new Set<string>();
  const invalidRows: Array<{ index: number; reason: string }> = [];

  normalizedRows.forEach((row, index) => {
    const sku = row.sku ? String(row.sku).trim() : null;
    const productId = row.product_id ? String(row.product_id).trim() : null;

    if (!sku && !productId) {
      invalidRows.push({ index, reason: 'missing sku or product_id' });
      return;
    }

    const dedupeKey = sku || productId || `${row.order_id || 'unknown'}-${row.product_title || 'unknown'}`;
    if (seen.has(dedupeKey)) {
      invalidRows.push({ index, reason: 'duplicate row detected' });
      return;
    }

    seen.add(dedupeKey);
    validRows.push(row);
  });

  return {
    rows: validRows,
    invalidRows,
    totalRows: normalizedRows.length,
    validRowCount: validRows.length,
    rejectedRowCount: invalidRows.length
  };
}

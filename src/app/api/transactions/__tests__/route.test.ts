/**
 * Unit tests for POST /api/transactions
 *
 * Calls the route handler directly (no HTTP server needed in Next.js App Router).
 * Each test resets the in-memory store to keep tests isolated.
 */

import { NextRequest } from 'next/server';

// Import after defining mocks so module-level `transactions` array is accessible
import { POST, transactions } from '../route';

// ── helpers ────────────────────────────────────────────────────────────────

function makeRequest(body: unknown): NextRequest {
  return new NextRequest('http://localhost/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** Reset the shared in-memory store between tests */
function resetStore(): void {
  transactions.splice(0, transactions.length);
}

// ── suite ──────────────────────────────────────────────────────────────────

describe('POST /api/transactions', () => {
  beforeEach(resetStore);

  // ── 201 success ───────────────────────────────────────────────────────────

  it('returns 201 with the stored transaction on a valid credit request', async () => {
    const req = makeRequest({ amount: 100, currency: 'USD', type: 'credit' });
    const res = await POST(req);

    expect(res.status).toBe(201);

    const json = await res.json();
    expect(json).toHaveProperty('transaction');

    const tx = json.transaction;
    expect(tx.id).toMatch(/^[0-9a-f-]{36}$/); // UUID format
    expect(tx.amount).toBe(100);
    expect(tx.currency).toBe('USD');
    expect(tx.type).toBe('credit');
    expect(tx.createdAt).toBeDefined();

    // Also persisted in the store
    expect(transactions).toHaveLength(1);
    expect(transactions[0]!.id).toBe(tx.id);
  });

  it('returns 201 with a debit transaction and an optional description', async () => {
    const req = makeRequest({
      amount: 49.99,
      currency: 'eur',          // lower-case → should be normalised to EUR
      type: 'debit',
      description: 'Monthly subscription',
    });
    const res = await POST(req);

    expect(res.status).toBe(201);

    const { transaction } = await res.json();
    expect(transaction.currency).toBe('EUR');
    expect(transaction.type).toBe('debit');
    expect(transaction.description).toBe('Monthly subscription');
  });

  it('assigns a different UUID for each stored transaction', async () => {
    const body = { amount: 1, currency: 'GBP', type: 'credit' };
    const res1 = await POST(makeRequest(body));
    const res2 = await POST(makeRequest(body));

    const { transaction: t1 } = await res1.json();
    const { transaction: t2 } = await res2.json();

    expect(t1.id).not.toBe(t2.id);
    expect(transactions).toHaveLength(2);
  });

  // ── 400 — missing fields ─────────────────────────────────────────────────

  it('returns 400 with field="amount" when amount is missing', async () => {
    const req = makeRequest({ currency: 'USD', type: 'credit' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('error');
    expect(json).toHaveProperty('field', 'amount');
  });

  it('returns 400 with field="currency" when currency is missing', async () => {
    const req = makeRequest({ amount: 50, type: 'debit' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('error');
    expect(json).toHaveProperty('field', 'currency');
  });

  it('returns 400 with field="type" when type is missing', async () => {
    const req = makeRequest({ amount: 50, currency: 'USD' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('error');
    expect(json).toHaveProperty('field', 'type');
  });

  // ── 400 — invalid values ─────────────────────────────────────────────────

  it('returns 400 with field="currency" for an unsupported currency code', async () => {
    const req = makeRequest({ amount: 100, currency: 'XYZ', type: 'credit' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('field', 'currency');
    expect(json.error).toMatch(/currency/i);
  });

  it('returns 400 with field="amount" when amount is zero', async () => {
    const req = makeRequest({ amount: 0, currency: 'USD', type: 'credit' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('field', 'amount');
  });

  it('returns 400 with field="amount" when amount is negative', async () => {
    const req = makeRequest({ amount: -5, currency: 'USD', type: 'debit' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('field', 'amount');
  });

  it('returns 400 with field="amount" when amount is a non-numeric string', async () => {
    const req = makeRequest({ amount: 'lots', currency: 'USD', type: 'credit' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('field', 'amount');
  });

  it('returns 400 with field="type" for an invalid transaction type', async () => {
    const req = makeRequest({ amount: 10, currency: 'USD', type: 'transfer' });
    const res = await POST(req);

    expect(res.status).toBe(400);

    const json = await res.json();
    expect(json).toHaveProperty('field', 'type');
  });

  // ── nothing is stored on error ────────────────────────────────────────────

  it('does not persist a transaction when validation fails', async () => {
    await POST(makeRequest({ currency: 'USD', type: 'credit' })); // missing amount
    expect(transactions).toHaveLength(0);
  });
});

/**
 * Tests for GET /api/transactions/summary?month=YYYY-MM
 *
 * Strategy: construct a real NextRequest, call the route handler directly,
 * assert on the JSON response. The handler uses `makeGetTransactionSummaryUseCase`
 * which relies on the module-level singleton InMemoryTransactionRepository —
 * so we exercise the full stack without an HTTP server.
 *
 * For deterministic state we bypass the container and test the use case +
 * repository directly for behaviour, then test the route handler for
 * HTTP contract concerns (param validation).
 */

import { NextRequest } from 'next/server';

import { Transaction } from '@/domain/entities/Transaction';
import { UniqueId } from '@/domain/value-objects/UniqueId';
import { InMemoryTransactionRepository } from '@/infrastructure/persistence/InMemoryTransactionRepository';
import { GetTransactionSummaryUseCase } from '@/application/use-cases/transaction/GetTransactionSummaryUseCase';
import type { TransactionSummaryDto } from '@/application/dtos/TransactionDto';

import { GET } from '../route';

// ─── helpers ────────────────────────────────────────────────────────────────

function makeRequest(month?: string): NextRequest {
  const url = month
    ? `http://localhost/api/transactions/summary?month=${month}`
    : 'http://localhost/api/transactions/summary';
  return new NextRequest(url);
}

function makeTx(
  id: string,
  type: 'income' | 'expense',
  amount: number,
  category: string,
  occurredAt: Date,
): Transaction {
  return new Transaction({
    id: new UniqueId(id),
    type,
    amount,
    category,
    occurred_at: occurredAt,
  });
}

async function json(response: Response) {
  return response.json() as Promise<{ success: boolean; data?: TransactionSummaryDto; error?: { code: string; message: string } }>;
}

// ─── HTTP contract (route handler) ──────────────────────────────────────────

describe('GET /api/transactions/summary — HTTP contract', () => {
  it('returns 400 when month param is missing', async () => {
    const res = await GET(makeRequest());
    expect(res.status).toBe(400);
    const body = await json(res);
    expect(body.success).toBe(false);
    expect(body.error?.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 when month param has wrong format (YYYY-M)', async () => {
    const res = await GET(makeRequest('2024-1'));
    expect(res.status).toBe(400);
    const body = await json(res);
    expect(body.success).toBe(false);
    expect(body.error?.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 when month param has wrong format (YYYYMM)', async () => {
    const res = await GET(makeRequest('202401'));
    expect(res.status).toBe(400);
    const body = await json(res);
    expect(body.success).toBe(false);
    expect(body.error?.code).toBe('VALIDATION_ERROR');
  });

  it('returns 400 when month is out of range (month 13)', async () => {
    const res = await GET(makeRequest('2024-13'));
    expect(res.status).toBe(400);
    const body = await json(res);
    expect(body.success).toBe(false);
    expect(body.error?.code).toBe('VALIDATION_ERROR');
  });

  it('returns 200 with zero-filled summary for a valid month (via container singleton)', async () => {
    // The container singleton is empty on first run; any valid month → 200 + zeros
    const res = await GET(makeRequest('2020-01'));
    expect(res.status).toBe(200);
    const body = await json(res);
    expect(body.success).toBe(true);
    expect(body.data?.month).toBe('2020-01');
    expect(body.data?.income_total).toBe(0);
    expect(body.data?.expense_total).toBe(0);
    expect(body.data?.net).toBe(0);
    expect(body.data?.by_category).toEqual({});
  });
});

// ─── Use-case behaviour (summary computation) ────────────────────────────────

describe('GetTransactionSummaryUseCase — behaviour', () => {
  let repo: InMemoryTransactionRepository;
  let useCase: GetTransactionSummaryUseCase;

  beforeEach(() => {
    repo = new InMemoryTransactionRepository();
    useCase = new GetTransactionSummaryUseCase(repo);
  });

  async function execute(monthLabel: string) {
    const [yearStr, monthStr] = monthLabel.split('-') as [string, string];
    return useCase.execute({
      year: parseInt(yearStr, 10),
      month: parseInt(monthStr, 10),
      monthLabel,
    });
  }

  it('returns zero summary for an empty month', async () => {
    const result = await execute('2024-03');
    expect(result).toEqual<TransactionSummaryDto>({
      month: '2024-03',
      income_total: 0,
      expense_total: 0,
      net: 0,
      by_category: {},
    });
  });

  it('computes income_total, expense_total, net and by_category correctly', async () => {
    await repo.save(makeTx('t1', 'income', 1000, 'salary', new Date('2024-03-05')));
    await repo.save(makeTx('t2', 'income', 200.5, 'freelance', new Date('2024-03-10')));
    await repo.save(makeTx('t3', 'expense', 300, 'rent', new Date('2024-03-15')));
    await repo.save(makeTx('t4', 'expense', 50.25, 'rent', new Date('2024-03-20')));
    // Transaction in a different month — must be excluded
    await repo.save(makeTx('t5', 'income', 999, 'salary', new Date('2024-04-01')));

    const result = await execute('2024-03');

    expect(result.month).toBe('2024-03');
    expect(result.income_total).toBe(1200.5);
    expect(result.expense_total).toBe(350.25);
    expect(result.net).toBe(850.25);
    expect(result.by_category).toEqual({
      salary: { count: 1, total: 1000 },
      freelance: { count: 1, total: 200.5 },
      rent: { count: 2, total: 350.25 },
    });
  });

  it('rounds all numeric fields to 2 decimal places', async () => {
    // 0.1 + 0.2 in JS = 0.30000000000000004 — should be rounded to 0.3
    await repo.save(makeTx('r1', 'income', 0.1, 'misc', new Date('2024-06-01')));
    await repo.save(makeTx('r2', 'income', 0.2, 'misc', new Date('2024-06-02')));

    const result = await execute('2024-06');

    expect(result.income_total).toBe(0.3);
    expect(result.by_category['misc']?.total).toBe(0.3);
  });

  it('handles a month with only income transactions', async () => {
    await repo.save(makeTx('i1', 'income', 500, 'bonus', new Date('2024-07-10')));

    const result = await execute('2024-07');

    expect(result.income_total).toBe(500);
    expect(result.expense_total).toBe(0);
    expect(result.net).toBe(500);
    expect(result.by_category).toEqual({ bonus: { count: 1, total: 500 } });
  });

  it('handles a month with only expense transactions', async () => {
    await repo.save(makeTx('e1', 'expense', 120.99, 'utilities', new Date('2024-08-05')));

    const result = await execute('2024-08');

    expect(result.income_total).toBe(0);
    expect(result.expense_total).toBe(120.99);
    expect(result.net).toBe(-120.99);
    expect(result.by_category).toEqual({ utilities: { count: 1, total: 120.99 } });
  });

  it('does not include transactions from adjacent months', async () => {
    await repo.save(makeTx('adj1', 'income', 1000, 'salary', new Date('2024-02-28')));
    await repo.save(makeTx('adj2', 'income', 2000, 'salary', new Date('2024-04-01')));

    const result = await execute('2024-03');

    expect(result.income_total).toBe(0);
    expect(result.by_category).toEqual({});
  });
});

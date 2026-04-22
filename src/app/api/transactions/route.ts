import { randomUUID } from 'crypto';

import { NextResponse, type NextRequest } from 'next/server';

import {
  Transaction,
  ValidationError,
  validateTransaction,
  type TransactionProps,
} from '@/domain/entities/Transaction';

/**
 * In-memory store — no DB yet.
 * Module-level so it persists across requests within a single server process.
 */
const transactions: Transaction[] = [];

/**
 * POST /api/transactions
 *
 * Accepts a transaction body, validates it, assigns a UUID, stores it
 * in the in-memory array, and returns 201 with the stored transaction.
 *
 * Interfaces layer — thin: parse → validate → store → respond.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as Partial<
      Omit<TransactionProps, 'id' | 'createdAt'>
    >;

    // Throws ValidationError (with optional .field) on bad input
    validateTransaction(body);

    const transaction = new Transaction({
      id: randomUUID(),
      amount: body.amount as number,
      currency: (body.currency as string).toUpperCase(),
      type: body.type as TransactionProps['type'],
      description: body.description,
      createdAt: new Date(),
    });

    transactions.push(transaction);

    return NextResponse.json({ transaction: transaction.toJSON() }, { status: 201 });
  } catch (err) {
    if (err instanceof ValidationError) {
      const payload: { error: string; field?: string } = { error: err.message };
      if (err.field !== undefined) payload.field = err.field;
      return NextResponse.json(payload, { status: 400 });
    }

    // Unexpected errors
    console.error('[POST /api/transactions]', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

/**
 * Exported for testing — allows tests to inspect / reset the store.
 */
export { transactions };

/**
 * Transaction — Entity
 *
 * Represents a financial transaction in the domain.
 * Provides a plain interface for the shape and a standalone
 * validateTransaction() guard that throws ValidationError on
 * any invariant violation.
 *
 * Domain layer — imports only from domain/.
 */

// ── Custom error ─────────────────────────────────────────────────────────────

/**
 * ValidationError is thrown by validateTransaction() when the supplied
 * data violates one or more Transaction invariants.
 *
 * `field` identifies the offending property so callers can map errors back
 * to individual form fields.
 */
export class ValidationError extends Error {
  public readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// ── Transaction shape ─────────────────────────────────────────────────────────

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  category: string;
  description?: string;
  occurred_at: string;
  type: TransactionType;
}

// ── Internal constants ────────────────────────────────────────────────────────

const CURRENCY_REGEX = /^[A-Z]{3}$/;

/**
 * ISO 8601 datetime — requires at least a full date + time component.
 * Accepts both "Z" and numeric offset forms (e.g. +05:30).
 * Note: We deliberately validate the *format* here; full calendar-logic
 * correctness (e.g. February 30th) is delegated to Date parsing.
 */
const ISO_DATETIME_REGEX =
  /^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

const VALID_TYPES: ReadonlySet<string> = new Set(['income', 'expense']);

const MAX_CATEGORY_LENGTH = 50;

// ── Validation helpers ────────────────────────────────────────────────────────

function fail(field: string, message: string): never {
  throw new ValidationError(field, message);
}

function validateId(id: unknown): asserts id is string {
  if (typeof id !== 'string' || id.trim().length === 0) {
    fail('id', 'id must be a non-empty string.');
  }
}

function validateAmount(amount: unknown): asserts amount is number {
  if (typeof amount !== 'number') {
    fail('amount', 'amount must be a number.');
  }
  if (!Number.isFinite(amount)) {
    fail('amount', 'amount must be a finite number.');
  }
  if (amount === 0) {
    fail('amount', 'amount must not be zero.');
  }
  // Max 2 decimal places: multiply by 100, check it is an integer.
  if (!Number.isInteger(Math.round(amount * 1e10) / 1e8)) {
    fail('amount', 'amount must have at most 2 decimal places.');
  }
}

function validateCurrency(currency: unknown): asserts currency is string {
  if (typeof currency !== 'string') {
    fail('currency', 'currency must be a string.');
  }
  if (!CURRENCY_REGEX.test(currency)) {
    fail('currency', 'currency must be a 3-letter uppercase ISO 4217 code (e.g. "USD").');
  }
}

function validateCategory(category: unknown): asserts category is string {
  if (typeof category !== 'string') {
    fail('category', 'category must be a string.');
  }
  if (category.trim().length === 0) {
    fail('category', 'category must be a non-empty string.');
  }
  if (category.length > MAX_CATEGORY_LENGTH) {
    fail(
      'category',
      `category must be at most ${MAX_CATEGORY_LENGTH} characters.`,
    );
  }
}

function validateDescription(description: unknown): asserts description is string | undefined {
  if (description === undefined) return;
  if (typeof description !== 'string') {
    fail('description', 'description must be a string when provided.');
  }
}

function validateOccurredAt(occurred_at: unknown): asserts occurred_at is string {
  if (typeof occurred_at !== 'string') {
    fail('occurred_at', 'occurred_at must be a string.');
  }
  if (!ISO_DATETIME_REGEX.test(occurred_at)) {
    fail('occurred_at', 'occurred_at must be a valid ISO 8601 datetime string (e.g. "2024-01-15T10:30:00Z").');
  }
  // Secondary guard: ensure Date can actually parse it to a valid date.
  if (isNaN(new Date(occurred_at).getTime())) {
    fail('occurred_at', 'occurred_at is not a valid date.');
  }
}

function validateType(type: unknown): asserts type is TransactionType {
  if (typeof type !== 'string') {
    fail('type', 'type must be a string.');
  }
  if (!VALID_TYPES.has(type)) {
    fail('type', 'type must be "income" or "expense".');
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Validates an unknown value and, if all invariants pass, returns it typed
 * as a Transaction.
 *
 * Throws `ValidationError` (with a `field` property) on the FIRST violation
 * found, following the same fail-fast convention used by the other domain
 * validators in this project.
 */
export function validateTransaction(t: unknown): Transaction {
  if (t === null || typeof t !== 'object') {
    throw new ValidationError('transaction', 'transaction must be a non-null object.');
  }

  const raw = t as Record<string, unknown>;

  validateId(raw['id']);
  validateAmount(raw['amount']);
  validateCurrency(raw['currency']);
  validateCategory(raw['category']);
  validateDescription(raw['description']);
  validateOccurredAt(raw['occurred_at']);
  validateType(raw['type']);

  // Return a clean object with only the known Transaction keys.
  const result: Transaction = {
    id: raw['id'] as string,
    amount: raw['amount'] as number,
    currency: raw['currency'] as string,
    category: raw['category'] as string,
    occurred_at: raw['occurred_at'] as string,
    type: raw['type'] as TransactionType,
  };

  if (raw['description'] !== undefined) {
    result.description = raw['description'] as string;
  }

  return result;
}

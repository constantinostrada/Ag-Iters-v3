import {
  Transaction,
  ValidationError,
  validateTransaction,
} from '../entities/Transaction';

// ── Helpers ───────────────────────────────────────────────────────────────────

function valid(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'txn-001',
    amount: 49.99,
    currency: 'USD',
    category: 'Groceries',
    occurred_at: '2024-06-15T08:30:00Z',
    type: 'expense',
    ...overrides,
  };
}

function expectValidationError(input: unknown, field: string): void {
  try {
    validateTransaction(input);
    throw new Error('Expected validateTransaction to throw but it did not.');
  } catch (err) {
    expect(err).toBeInstanceOf(ValidationError);
    expect((err as ValidationError).field).toBe(field);
  }
}

// ── Valid cases ───────────────────────────────────────────────────────────────

describe('validateTransaction — valid inputs', () => {
  it('returns a Transaction for a fully-specified valid object', () => {
    const result = validateTransaction(valid());
    const expected: Transaction = {
      id: 'txn-001',
      amount: 49.99,
      currency: 'USD',
      category: 'Groceries',
      occurred_at: '2024-06-15T08:30:00Z',
      type: 'expense',
    };
    expect(result).toEqual(expected);
  });

  it('accepts type "income"', () => {
    const result = validateTransaction(valid({ type: 'income' }));
    expect(result.type).toBe('income');
  });

  it('accepts an optional description', () => {
    const result = validateTransaction(
      valid({ description: 'Weekly shop at Tesco' }),
    );
    expect(result.description).toBe('Weekly shop at Tesco');
  });

  it('omits description key when not provided', () => {
    const result = validateTransaction(valid());
    expect('description' in result).toBe(false);
  });

  it('accepts a positive amount', () => {
    const result = validateTransaction(valid({ amount: 1000.5 }));
    expect(result.amount).toBe(1000.5);
  });

  it('accepts a negative amount (expense stored as negative)', () => {
    const result = validateTransaction(valid({ amount: -20.01 }));
    expect(result.amount).toBe(-20.01);
  });

  it('accepts amount with exactly 2 decimal places', () => {
    const result = validateTransaction(valid({ amount: 0.01 }));
    expect(result.amount).toBe(0.01);
  });

  it('accepts amount with 1 decimal place', () => {
    const result = validateTransaction(valid({ amount: 5.5 }));
    expect(result.amount).toBe(5.5);
  });

  it('accepts amount with no decimal places (integer)', () => {
    const result = validateTransaction(valid({ amount: 100 }));
    expect(result.amount).toBe(100);
  });

  it('accepts occurred_at with numeric timezone offset', () => {
    const result = validateTransaction(
      valid({ occurred_at: '2024-03-10T14:00:00+05:30' }),
    );
    expect(result.occurred_at).toBe('2024-03-10T14:00:00+05:30');
  });

  it('accepts occurred_at with milliseconds', () => {
    const result = validateTransaction(
      valid({ occurred_at: '2024-01-01T00:00:00.000Z' }),
    );
    expect(result.occurred_at).toBe('2024-01-01T00:00:00.000Z');
  });

  it('accepts a category of exactly 50 characters', () => {
    const result = validateTransaction(
      valid({ category: 'A'.repeat(50) }),
    );
    expect(result.category).toHaveLength(50);
  });
});

// ── Missing fields ────────────────────────────────────────────────────────────

describe('validateTransaction — missing fields', () => {
  it('throws ValidationError with field "id" when id is missing', () => {
    const { id: _id, ...rest } = valid() as Record<string, unknown> & { id: unknown };
    expectValidationError(rest, 'id');
  });

  it('throws ValidationError with field "amount" when amount is missing', () => {
    const { amount: _amount, ...rest } = valid() as Record<string, unknown> & { amount: unknown };
    expectValidationError(rest, 'amount');
  });

  it('throws ValidationError with field "currency" when currency is missing', () => {
    const { currency: _currency, ...rest } = valid() as Record<string, unknown> & { currency: unknown };
    expectValidationError(rest, 'currency');
  });

  it('throws ValidationError with field "category" when category is missing', () => {
    const { category: _category, ...rest } = valid() as Record<string, unknown> & { category: unknown };
    expectValidationError(rest, 'category');
  });

  it('throws ValidationError with field "occurred_at" when occurred_at is missing', () => {
    const { occurred_at: _oa, ...rest } = valid() as Record<string, unknown> & { occurred_at: unknown };
    expectValidationError(rest, 'occurred_at');
  });

  it('throws ValidationError with field "type" when type is missing', () => {
    const { type: _type, ...rest } = valid() as Record<string, unknown> & { type: unknown };
    expectValidationError(rest, 'type');
  });
});

// ── Wrong types ───────────────────────────────────────────────────────────────

describe('validateTransaction — wrong types', () => {
  it('throws for non-string id', () => {
    expectValidationError(valid({ id: 42 }), 'id');
  });

  it('throws for non-number amount', () => {
    expectValidationError(valid({ amount: '50' }), 'amount');
  });

  it('throws for non-string currency', () => {
    expectValidationError(valid({ currency: 840 }), 'currency');
  });

  it('throws for non-string category', () => {
    expectValidationError(valid({ category: true }), 'category');
  });

  it('throws for non-string description when provided', () => {
    expectValidationError(valid({ description: 123 }), 'description');
  });

  it('throws for non-string occurred_at', () => {
    expectValidationError(valid({ occurred_at: new Date() }), 'occurred_at');
  });

  it('throws for non-string type', () => {
    expectValidationError(valid({ type: 1 }), 'type');
  });

  it('throws for null input', () => {
    expect(() => validateTransaction(null)).toThrow(ValidationError);
  });

  it('throws for a primitive input', () => {
    expect(() => validateTransaction('transaction')).toThrow(ValidationError);
  });

  it('throws for array input', () => {
    expect(() => validateTransaction([])).toThrow(ValidationError);
  });
});

// ── amount edge cases ─────────────────────────────────────────────────────────

describe('validateTransaction — amount edge cases', () => {
  it('throws for amount = 0', () => {
    expectValidationError(valid({ amount: 0 }), 'amount');
  });

  it('throws for amount = Infinity', () => {
    expectValidationError(valid({ amount: Infinity }), 'amount');
  });

  it('throws for amount = -Infinity', () => {
    expectValidationError(valid({ amount: -Infinity }), 'amount');
  });

  it('throws for amount = NaN', () => {
    expectValidationError(valid({ amount: NaN }), 'amount');
  });

  it('throws for amount with 3 decimal places', () => {
    expectValidationError(valid({ amount: 1.001 }), 'amount');
  });

  it('throws for amount with many decimal places', () => {
    expectValidationError(valid({ amount: 9.999 }), 'amount');
  });
});

// ── currency edge cases ───────────────────────────────────────────────────────

describe('validateTransaction — currency edge cases', () => {
  it('throws for lowercase "usd"', () => {
    expectValidationError(valid({ currency: 'usd' }), 'currency');
  });

  it('throws for mixed-case "Us"', () => {
    expectValidationError(valid({ currency: 'Us' }), 'currency');
  });

  it('throws for 2-letter "US"', () => {
    expectValidationError(valid({ currency: 'US' }), 'currency');
  });

  it('throws for 4-letter "USDD"', () => {
    expectValidationError(valid({ currency: 'USDD' }), 'currency');
  });

  it('throws for empty string currency', () => {
    expectValidationError(valid({ currency: '' }), 'currency');
  });
});

// ── occurred_at edge cases ────────────────────────────────────────────────────

describe('validateTransaction — occurred_at edge cases', () => {
  it('throws for date-only string "2024-01-15"', () => {
    expectValidationError(valid({ occurred_at: '2024-01-15' }), 'occurred_at');
  });

  it('throws for obviously invalid string', () => {
    expectValidationError(valid({ occurred_at: 'not-a-date' }), 'occurred_at');
  });

  it('throws for ISO date without timezone "2024-01-15T10:30:00"', () => {
    expectValidationError(
      valid({ occurred_at: '2024-01-15T10:30:00' }),
      'occurred_at',
    );
  });

  it('throws for empty string occurred_at', () => {
    expectValidationError(valid({ occurred_at: '' }), 'occurred_at');
  });
});

// ── category edge cases ───────────────────────────────────────────────────────

describe('validateTransaction — category edge cases', () => {
  it('throws for empty string category', () => {
    expectValidationError(valid({ category: '' }), 'category');
  });

  it('throws for whitespace-only category', () => {
    expectValidationError(valid({ category: '   ' }), 'category');
  });

  it('throws for category exceeding 50 characters', () => {
    expectValidationError(valid({ category: 'A'.repeat(51) }), 'category');
  });
});

// ── type edge cases ───────────────────────────────────────────────────────────

describe('validateTransaction — type edge cases', () => {
  it('throws for type "transfer"', () => {
    expectValidationError(valid({ type: 'transfer' }), 'type');
  });

  it('throws for type "Income" (wrong casing)', () => {
    expectValidationError(valid({ type: 'Income' }), 'type');
  });

  it('throws for empty string type', () => {
    expectValidationError(valid({ type: '' }), 'type');
  });
});

// ── ValidationError class ─────────────────────────────────────────────────────

describe('ValidationError', () => {
  it('is an instance of Error', () => {
    const err = new ValidationError('amount', 'amount must be finite.');
    expect(err).toBeInstanceOf(Error);
  });

  it('has the correct name', () => {
    const err = new ValidationError('currency', 'bad currency');
    expect(err.name).toBe('ValidationError');
  });

  it('exposes the field property', () => {
    const err = new ValidationError('category', 'too long');
    expect(err.field).toBe('category');
    expect(err.message).toBe('too long');
  });

  it('preserves the correct prototype chain for instanceof checks', () => {
    const err = new ValidationError('id', 'empty id');
    expect(err instanceof ValidationError).toBe(true);
    expect(err instanceof Error).toBe(true);
  });
});

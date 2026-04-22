import { ValidationException } from '../exceptions/DomainException';

/**
 * Transaction — Entity
 *
 * Represents a financial transaction in the domain.
 * Guards all invariants internally via validateTransaction.
 *
 * Domain layer — imports only from domain/.
 */

export type TransactionType = 'credit' | 'debit';

export interface TransactionProps {
  id: string;
  amount: number;
  currency: string;
  type: TransactionType;
  description?: string | undefined;
  createdAt: Date;
}

/** ISO 4217 subset of supported currency codes */
const VALID_CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY']);

/**
 * Validates a partial transaction body and throws ValidationError with
 * a `field` property attached when a specific field is invalid.
 *
 * Exported so route handlers can call it without constructing a full entity.
 */
export class ValidationError extends Error {
  public readonly field: string | undefined;

  constructor(message: string, field?: string) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function validateTransaction(
  body: Partial<Omit<TransactionProps, 'id' | 'createdAt'>>,
): void {
  if (body.amount === undefined || body.amount === null) {
    throw new ValidationError('amount is required.', 'amount');
  }
  if (typeof body.amount !== 'number' || !isFinite(body.amount)) {
    throw new ValidationError('amount must be a finite number.', 'amount');
  }
  if (body.amount <= 0) {
    throw new ValidationError('amount must be greater than zero.', 'amount');
  }

  if (!body.currency) {
    throw new ValidationError('currency is required.', 'currency');
  }
  if (!VALID_CURRENCIES.has(body.currency.toUpperCase())) {
    throw new ValidationError(
      `currency must be one of: ${[...VALID_CURRENCIES].join(', ')}.`,
      'currency',
    );
  }

  if (!body.type) {
    throw new ValidationError('type is required.', 'type');
  }
  if (body.type !== 'credit' && body.type !== 'debit') {
    throw new ValidationError('type must be "credit" or "debit".', 'type');
  }
}

export class Transaction {
  private readonly _id: string;
  private readonly _amount: number;
  private readonly _currency: string;
  private readonly _type: TransactionType;
  private readonly _description: string | undefined;
  private readonly _createdAt: Date;

  constructor(props: TransactionProps) {
    validateTransaction({
      amount: props.amount,
      currency: props.currency,
      type: props.type,
    });

    this._id = props.id;
    this._amount = props.amount;
    this._currency = props.currency.toUpperCase();
    this._type = props.type;
    this._description = props.description;
    this._createdAt = props.createdAt;
  }

  get id(): string {
    return this._id;
  }

  get amount(): number {
    return this._amount;
  }

  get currency(): string {
    return this._currency;
  }

  get type(): TransactionType {
    return this._type;
  }

  get description(): string | undefined {
    return this._description;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  toJSON(): TransactionProps {
    return {
      id: this._id,
      amount: this._amount,
      currency: this._currency,
      type: this._type,
      description: this._description,
      createdAt: this._createdAt,
    };
  }
}

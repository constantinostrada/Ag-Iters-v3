import { ValidationException } from '../exceptions/DomainException';
import { UniqueId } from '../value-objects/UniqueId';

/**
 * Transaction — Entity
 *
 * Represents a financial transaction (income or expense).
 * Guards all invariants internally.
 *
 * Domain layer — imports only from domain/.
 */

export type TransactionType = 'income' | 'expense';

export interface TransactionProps {
  id: UniqueId;
  type: TransactionType;
  amount: number;
  category: string;
  description?: string;
  occurred_at: Date;
}

export class Transaction {
  private _id: UniqueId;
  private _type: TransactionType;
  private _amount: number;
  private _category: string;
  private _description: string | undefined;
  private _occurred_at: Date;

  constructor(props: TransactionProps) {
    Transaction.validateAmount(props.amount);
    Transaction.validateCategory(props.category);

    this._id = props.id;
    this._type = props.type;
    this._amount = props.amount;
    this._category = props.category;
    this._description = props.description;
    this._occurred_at = props.occurred_at;
  }

  get id(): UniqueId {
    return this._id;
  }

  get type(): TransactionType {
    return this._type;
  }

  get amount(): number {
    return this._amount;
  }

  get category(): string {
    return this._category;
  }

  get description(): string | undefined {
    return this._description;
  }

  get occurred_at(): Date {
    return this._occurred_at;
  }

  isIncome(): boolean {
    return this._type === 'income';
  }

  isExpense(): boolean {
    return this._type === 'expense';
  }

  // ── Private invariant guards ──────────────────────────────────────────────

  private static validateAmount(amount: number): void {
    if (typeof amount !== 'number' || !isFinite(amount) || amount <= 0) {
      throw new ValidationException('Transaction amount must be a positive number.');
    }
  }

  private static validateCategory(category: string): void {
    if (!category || category.trim().length === 0) {
      throw new ValidationException('Transaction category cannot be empty.');
    }
  }
}

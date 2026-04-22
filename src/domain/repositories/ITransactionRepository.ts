import { Transaction } from '../entities/Transaction';

/**
 * ITransactionRepository — Repository Interface
 *
 * Defines persistence operations for Transaction entities.
 * Domain layer — implementations live in infrastructure/.
 */
export interface ITransactionRepository {
  save(transaction: Transaction): Promise<void>;
  findById(id: string): Promise<Transaction | null>;
  findAll(): Promise<Transaction[]>;
  findByMonth(year: number, month: number): Promise<Transaction[]>;
}

import { Transaction } from '@/domain/entities/Transaction';
import { ITransactionRepository } from '@/domain/repositories/ITransactionRepository';

/**
 * InMemoryTransactionRepository
 *
 * In-memory implementation of ITransactionRepository.
 * Used for local development and tests.
 *
 * Infrastructure layer.
 */
export class InMemoryTransactionRepository implements ITransactionRepository {
  private store: Map<string, Transaction> = new Map();

  async save(transaction: Transaction): Promise<void> {
    this.store.set(transaction.id.value, transaction);
  }

  async findById(id: string): Promise<Transaction | null> {
    return this.store.get(id) ?? null;
  }

  async findAll(): Promise<Transaction[]> {
    return Array.from(this.store.values());
  }

  async findByMonth(year: number, month: number): Promise<Transaction[]> {
    return Array.from(this.store.values()).filter((tx) => {
      const d = tx.occurred_at;
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
  }
}

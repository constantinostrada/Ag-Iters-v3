import { ITransactionRepository } from '@/domain/repositories/ITransactionRepository';
import { CategorySummaryDto, TransactionSummaryDto } from '../../dtos/TransactionDto';

/**
 * GetTransactionSummaryUseCase
 *
 * Computes monthly financial summary: total income, total expense,
 * net balance, and a per-category breakdown.
 *
 * Application layer — depends only on domain interfaces and DTOs.
 */

export interface GetTransactionSummaryInput {
  year: number;
  month: number; // 1-based (1 = January … 12 = December)
  monthLabel: string; // YYYY-MM string, for the response
}

export class GetTransactionSummaryUseCase {
  constructor(private readonly transactionRepository: ITransactionRepository) {}

  async execute(input: GetTransactionSummaryInput): Promise<TransactionSummaryDto> {
    const transactions = await this.transactionRepository.findByMonth(
      input.year,
      input.month,
    );

    let incomeTotal = 0;
    let expenseTotal = 0;
    const byCategory: Record<string, CategorySummaryDto> = {};

    for (const tx of transactions) {
      const cat = tx.category;

      if (!byCategory[cat]) {
        byCategory[cat] = { count: 0, total: 0 };
      }

      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      byCategory[cat]!.count += 1;
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      byCategory[cat]!.total += tx.amount;

      if (tx.isIncome()) {
        incomeTotal += tx.amount;
      } else {
        expenseTotal += tx.amount;
      }
    }

    // Round per-category totals
    for (const key of Object.keys(byCategory)) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      byCategory[key]!.total = round2(byCategory[key]!.total);
    }

    return {
      month: input.monthLabel,
      income_total: round2(incomeTotal),
      expense_total: round2(expenseTotal),
      net: round2(incomeTotal - expenseTotal),
      by_category: byCategory,
    };
  }
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

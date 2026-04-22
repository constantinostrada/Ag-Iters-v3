/**
 * TransactionDto — Application Data Transfer Objects
 *
 * Plain interfaces used to cross layer boundaries.
 * No domain types leak outside the application layer.
 */

export interface TransactionDto {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description?: string;
  occurred_at: string; // ISO 8601
}

export interface CategorySummaryDto {
  count: number;
  total: number;
}

export interface TransactionSummaryDto {
  month: string; // YYYY-MM
  income_total: number;
  expense_total: number;
  net: number;
  by_category: Record<string, CategorySummaryDto>;
}

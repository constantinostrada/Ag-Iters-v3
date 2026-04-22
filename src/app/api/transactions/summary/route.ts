import { type NextRequest } from 'next/server';

import { makeGetTransactionSummaryUseCase } from '@/infrastructure/container';
import { errorResponse, handleError, ok } from '@/interfaces/http/helpers/apiResponse';

/**
 * GET /api/transactions/summary?month=YYYY-MM
 *
 * Returns a monthly financial summary:
 *   income_total, expense_total, net, by_category breakdown.
 *
 * Interfaces layer — thin: validate input → call use case → serialize output.
 */

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export async function GET(request: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month');

    if (!month) {
      return errorResponse('Query param "month" is required.', 'VALIDATION_ERROR', 400);
    }

    if (!MONTH_RE.test(month)) {
      return errorResponse(
        'Query param "month" must be in YYYY-MM format.',
        'VALIDATION_ERROR',
        400,
      );
    }

    const [yearStr, monthStr] = month.split('-') as [string, string];
    const year = parseInt(yearStr, 10);
    const monthNumber = parseInt(monthStr, 10);

    const useCase = makeGetTransactionSummaryUseCase();
    const summary = await useCase.execute({ year, month: monthNumber, monthLabel: month });

    return ok(summary);
  } catch (err) {
    return handleError(err);
  }
}

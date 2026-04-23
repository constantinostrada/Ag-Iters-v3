import { type NextRequest } from 'next/server';

import type { SearchEmployeesInputDto } from '@/application/dtos/EmployeeDto';
import { makeSearchEmployeesUseCase } from '@/infrastructure/container';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';

/**
 * GET /api/employees?q=...&department=...&limit=...
 * Returns employees matching the search criteria.
 *
 * Interfaces layer.
 */
export async function GET(request: NextRequest): Promise<Response> {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = searchParams.get('limit');
    const parsedLimit = rawLimit === null ? undefined : Number.parseInt(rawLimit, 10);

    const dto: SearchEmployeesInputDto = {
      ...(searchParams.get('q') ? { query: searchParams.get('q') as string } : {}),
      ...(searchParams.get('department')
        ? { department: searchParams.get('department') as string }
        : {}),
      ...(typeof parsedLimit === 'number' && Number.isFinite(parsedLimit)
        ? { limit: parsedLimit }
        : {}),
    };

    const useCase = makeSearchEmployeesUseCase();
    const employees = await useCase.execute(dto);
    return ok(employees);
  } catch (err) {
    return handleError(err);
  }
}

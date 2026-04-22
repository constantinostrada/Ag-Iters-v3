import { type NextRequest } from 'next/server';

import { makeGetUserByIdUseCase } from '@/infrastructure/container';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';

/**
 * GET /api/users/[id]
 * Returns a single user by their ID.
 *
 * Interfaces layer.
 */

interface RouteParams {
  params: { id: string };
}

export async function GET(
  _request: NextRequest,
  { params }: RouteParams,
): Promise<Response> {
  try {
    const useCase = makeGetUserByIdUseCase();
    const user = await useCase.execute({ id: params.id });
    return ok(user);
  } catch (err) {
    return handleError(err);
  }
}

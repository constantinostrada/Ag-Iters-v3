import { type NextRequest } from 'next/server';

import type { CreateUserInputDto } from '@/application/dtos/UserDto';
import { makeCreateUserUseCase } from '@/infrastructure/container';
import { created, handleError } from '@/interfaces/http/helpers/apiResponse';

/**
 * POST /api/users
 * Creates a new user account and returns the created UserDto.
 *
 * Interfaces layer.
 */

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as Partial<CreateUserInputDto>;

    if (!body.name || !body.email) {
      return handleError(new Error('name and email are required.'));
    }

    const dto: CreateUserInputDto = {
      name: body.name,
      email: body.email,
      ...(body.role ? { role: body.role } : {}),
    };

    const useCase = makeCreateUserUseCase();
    const user = await useCase.execute(dto);
    return created(user);
  } catch (err) {
    return handleError(err);
  }
}

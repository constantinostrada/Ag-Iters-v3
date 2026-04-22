import { type NextRequest } from 'next/server';

import { makePublishPostUseCase } from '@/infrastructure/container';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';

/**
 * POST /api/posts/[slug]/publish
 * Transitions a post to published status.
 * Uses the post's id (supplied via the URL) to locate and update it.
 *
 * Note: In a real app the slug → id resolution would be part of the use case.
 * Here we accept the id in the request body for clarity.
 *
 * Interfaces layer.
 */

interface RouteParams {
  params: { slug: string };
}

export async function POST(
  request: NextRequest,
  _ctx: RouteParams,
): Promise<Response> {
  try {
    const body = (await request.json()) as { id?: string };

    if (!body.id) {
      return handleError(new Error('Post id is required in the request body.'));
    }

    const useCase = makePublishPostUseCase();
    const post = await useCase.execute({ id: body.id });
    return ok(post);
  } catch (err) {
    return handleError(err);
  }
}

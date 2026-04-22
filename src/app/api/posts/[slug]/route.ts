import { type NextRequest } from 'next/server';

import { makeGetPostBySlugUseCase } from '@/infrastructure/container';
import { handleError, ok } from '@/interfaces/http/helpers/apiResponse';

/**
 * GET /api/posts/[slug]
 * Returns a single post by its URL slug.
 *
 * Interfaces layer.
 */

interface RouteParams {
  params: { slug: string };
}

export async function GET(
  _request: NextRequest,
  { params }: RouteParams,
): Promise<Response> {
  try {
    const useCase = makeGetPostBySlugUseCase();
    const post = await useCase.execute({ slug: params.slug });
    return ok(post);
  } catch (err) {
    return handleError(err);
  }
}

import { type NextRequest } from 'next/server';

import type { CreatePostInputDto } from '@/application/dtos/PostDto';
import {
  makeCreatePostUseCase,
  makeListPublishedPostsUseCase,
} from '@/infrastructure/container';
import { created, handleError, ok } from '@/interfaces/http/helpers/apiResponse';

/**
 * GET /api/posts
 * Returns all published posts.
 *
 * POST /api/posts
 * Creates a new post (draft) and returns the created PostDto.
 *
 * Interfaces layer — thin: validate input → call use case → serialize output.
 */

export async function GET(): Promise<Response> {
  try {
    const useCase = makeListPublishedPostsUseCase();
    const posts = await useCase.execute();
    return ok(posts);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as Partial<CreatePostInputDto>;

    // Input validation (not business rules — those live in the domain)
    if (!body.title || !body.content || !body.authorId) {
      return handleError(new Error('title, content, and authorId are required.'));
    }

    const dto: CreatePostInputDto = {
      title: body.title,
      content: body.content,
      authorId: body.authorId,
    };

    const useCase = makeCreatePostUseCase();
    const post = await useCase.execute(dto);
    return created(post);
  } catch (err) {
    return handleError(err);
  }
}

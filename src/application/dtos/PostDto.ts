/**
 * PostDto — Data Transfer Object
 *
 * Represents a Post in public-facing use case output.
 * No domain types leak outside the application layer.
 *
 * Application layer — imports only from domain/ and application/.
 */
export interface PostDto {
  id: string;
  title: string;
  slug: string;
  content: string;
  authorId: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

// ── Input DTOs ────────────────────────────────────────────────────────────────

export interface CreatePostInputDto {
  title: string;
  content: string;
  authorId: string;
}

export interface UpdatePostInputDto {
  id: string;
  title?: string;
  content?: string;
}

export interface PublishPostInputDto {
  id: string;
}

export interface GetPostBySlugInputDto {
  slug: string;
}

export interface GetPostsByAuthorInputDto {
  authorId: string;
}

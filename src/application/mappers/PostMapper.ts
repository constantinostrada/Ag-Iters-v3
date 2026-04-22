import type { Post } from '@/domain/entities/Post';

import type { PostDto } from '../dtos/PostDto';

/**
 * PostMapper — Application Mapper
 *
 * Converts domain Post entities into PostDtos.
 * Only direction needed here: domain → DTO (outward).
 *
 * Application layer — imports from domain/ and application/.
 */
export class PostMapper {
  static toDto(post: Post): PostDto {
    return {
      id: post.id.value,
      title: post.title,
      slug: post.slug.value,
      content: post.content,
      authorId: post.authorId.value,
      status: post.status,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    };
  }

  static toDtoList(posts: Post[]): PostDto[] {
    return posts.map(PostMapper.toDto);
  }
}

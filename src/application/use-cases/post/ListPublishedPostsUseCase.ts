import type { IPostRepository } from '@/domain/repositories/IPostRepository';

import type { PostDto } from '../../dtos/PostDto';
import { PostMapper } from '../../mappers/PostMapper';

/**
 * ListPublishedPostsUseCase
 *
 * Returns all published posts as DTOs.
 *
 * Application layer.
 */
export class ListPublishedPostsUseCase {
  constructor(private readonly postRepository: IPostRepository) {}

  async execute(): Promise<PostDto[]> {
    const posts = await this.postRepository.findAllPublished();
    return PostMapper.toDtoList(posts);
  }
}

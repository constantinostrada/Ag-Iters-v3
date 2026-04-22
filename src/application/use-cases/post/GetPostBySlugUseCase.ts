import { NotFoundException } from '@/domain/exceptions/DomainException';
import type { IPostRepository } from '@/domain/repositories/IPostRepository';
import { Slug } from '@/domain/value-objects/Slug';

import type { GetPostBySlugInputDto, PostDto } from '../../dtos/PostDto';
import { PostMapper } from '../../mappers/PostMapper';

/**
 * GetPostBySlugUseCase
 *
 * Fetches a single published post by its URL slug.
 *
 * Application layer.
 */
export class GetPostBySlugUseCase {
  constructor(private readonly postRepository: IPostRepository) {}

  async execute(dto: GetPostBySlugInputDto): Promise<PostDto> {
    const slug = new Slug(dto.slug);
    const post = await this.postRepository.findBySlug(slug);

    if (!post) {
      throw new NotFoundException('Post', dto.slug);
    }

    return PostMapper.toDto(post);
  }
}

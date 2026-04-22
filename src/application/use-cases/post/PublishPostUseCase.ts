import { NotFoundException } from '@/domain/exceptions/DomainException';
import type { IPostRepository } from '@/domain/repositories/IPostRepository';
import { UniqueId } from '@/domain/value-objects/UniqueId';

import type { PostDto, PublishPostInputDto } from '../../dtos/PostDto';
import { PostMapper } from '../../mappers/PostMapper';

/**
 * PublishPostUseCase
 *
 * Transitions a post from draft → published.
 * Business rule (cannot publish archived) lives in the Post entity.
 *
 * Application layer.
 */
export class PublishPostUseCase {
  constructor(private readonly postRepository: IPostRepository) {}

  async execute(dto: PublishPostInputDto): Promise<PostDto> {
    const id = new UniqueId(dto.id);
    const post = await this.postRepository.findById(id);

    if (!post) {
      throw new NotFoundException('Post', dto.id);
    }

    // Domain rule enforced inside entity
    post.publish();

    await this.postRepository.save(post);

    return PostMapper.toDto(post);
  }
}

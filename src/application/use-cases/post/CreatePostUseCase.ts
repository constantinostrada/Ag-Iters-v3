import { Post } from '@/domain/entities/Post';
import { NotFoundException } from '@/domain/exceptions/DomainException';
import type { IPostRepository } from '@/domain/repositories/IPostRepository';
import type { IUserRepository } from '@/domain/repositories/IUserRepository';
import { SlugGeneratorService } from '@/domain/services/SlugGeneratorService';
import { UniqueId } from '@/domain/value-objects/UniqueId';

import type { CreatePostInputDto, PostDto } from '../../dtos/PostDto';
import { PostMapper } from '../../mappers/PostMapper';
import type { IIdGenerator } from '../../ports/IIdGenerator';

/**
 * CreatePostUseCase
 *
 * Orchestrates: validate author exists → generate unique slug
 * → construct Post entity → persist → return DTO.
 *
 * Application layer — receives all dependencies via constructor (DI).
 */
export class CreatePostUseCase {
  private readonly slugGenerator: SlugGeneratorService;

  constructor(
    private readonly postRepository: IPostRepository,
    private readonly userRepository: IUserRepository,
    private readonly idGenerator: IIdGenerator,
  ) {
    this.slugGenerator = new SlugGeneratorService(postRepository);
  }

  async execute(dto: CreatePostInputDto): Promise<PostDto> {
    // 1. Verify the author exists
    const authorId = new UniqueId(dto.authorId);
    const author = await this.userRepository.findById(authorId);
    if (!author) {
      throw new NotFoundException('User', dto.authorId);
    }

    // 2. Ensure the user may author posts (business rule lives in domain)
    if (!author.canAuthor()) {
      throw new NotFoundException('User', dto.authorId); // treat as forbidden
    }

    // 3. Generate a unique slug from the title
    const slug = await this.slugGenerator.generateUniqueSlug(dto.title);

    // 4. Build the Post entity (invariants validated inside constructor)
    const now = new Date();
    const post = new Post({
      id: new UniqueId(this.idGenerator.generate()),
      title: dto.title,
      slug,
      content: dto.content,
      authorId,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    });

    // 5. Persist
    await this.postRepository.save(post);

    // 6. Return DTO — never return the raw entity
    return PostMapper.toDto(post);
  }
}

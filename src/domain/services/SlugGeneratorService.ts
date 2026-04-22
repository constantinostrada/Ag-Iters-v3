import type { IPostRepository } from '../repositories/IPostRepository';
import { Slug } from '../value-objects/Slug';

/**
 * SlugGeneratorService — Domain Service
 *
 * Generates a unique URL slug for a post title.
 * Receives the repository interface via constructor (no direct dependency on DB).
 *
 * Domain layer — imports only from domain/.
 */
export class SlugGeneratorService {
  constructor(private readonly postRepository: IPostRepository) {}

  /**
   * Derives a slug from `title` and appends an incrementing suffix
   * until the slug is unique within the repository.
   */
  async generateUniqueSlug(title: string): Promise<Slug> {
    const base = Slug.fromRaw(title);
    const exists = await this.postRepository.slugExists(base);

    if (!exists) {
      return base;
    }

    let counter = 2;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const candidate = new Slug(`${base.value}-${counter}`);
      const candidateExists = await this.postRepository.slugExists(candidate);
      if (!candidateExists) {
        return candidate;
      }
      counter++;
    }
  }
}

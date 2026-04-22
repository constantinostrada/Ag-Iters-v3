import type { Post } from '@/domain/entities/Post';
import type { IPostRepository } from '@/domain/repositories/IPostRepository';
import type { Slug } from '@/domain/value-objects/Slug';
import type { UniqueId } from '@/domain/value-objects/UniqueId';

/**
 * InMemoryPostRepository — Infrastructure
 *
 * In-memory implementation of IPostRepository.
 * Suitable for development, testing, and as a reference implementation.
 *
 * Infrastructure layer — implements a domain interface; no business logic.
 */
export class InMemoryPostRepository implements IPostRepository {
  private readonly store = new Map<string, Post>();

  async save(post: Post): Promise<void> {
    this.store.set(post.id.value, post);
  }

  async findById(id: UniqueId): Promise<Post | null> {
    return this.store.get(id.value) ?? null;
  }

  async findBySlug(slug: Slug): Promise<Post | null> {
    for (const post of this.store.values()) {
      if (post.slug.equals(slug)) {
        return post;
      }
    }
    return null;
  }

  async findByAuthorId(authorId: UniqueId): Promise<Post[]> {
    return Array.from(this.store.values())
      .filter((post) => post.authorId.equals(authorId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findAllPublished(): Promise<Post[]> {
    return Array.from(this.store.values())
      .filter((post) => post.isPublished())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async deleteById(id: UniqueId): Promise<void> {
    this.store.delete(id.value);
  }

  async slugExists(slug: Slug): Promise<boolean> {
    for (const post of this.store.values()) {
      if (post.slug.equals(slug)) {
        return true;
      }
    }
    return false;
  }

  /** Test helper — clears the store between tests. */
  clear(): void {
    this.store.clear();
  }
}

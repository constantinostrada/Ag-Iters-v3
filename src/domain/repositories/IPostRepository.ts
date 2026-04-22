import type { Post } from '../entities/Post';
import type { Slug } from '../value-objects/Slug';
import type { UniqueId } from '../value-objects/UniqueId';

/**
 * IPostRepository — Repository Interface
 *
 * Describes WHAT persistence operations exist for Post,
 * NOT how they are implemented (no DB, no ORM).
 *
 * Domain layer — imports only from domain/.
 */
export interface IPostRepository {
  /** Persist a new or updated Post. */
  save(post: Post): Promise<void>;

  /** Find a Post by its unique identifier. Returns null if not found. */
  findById(id: UniqueId): Promise<Post | null>;

  /** Find a Post by its URL slug. Returns null if not found. */
  findBySlug(slug: Slug): Promise<Post | null>;

  /** Return all Posts belonging to a given author, sorted by creation date desc. */
  findByAuthorId(authorId: UniqueId): Promise<Post[]>;

  /** Return all published Posts, sorted by creation date desc. */
  findAllPublished(): Promise<Post[]>;

  /** Delete a Post by its unique identifier. */
  deleteById(id: UniqueId): Promise<void>;

  /** Check whether a slug is already taken. */
  slugExists(slug: Slug): Promise<boolean>;
}

import { ValidationException } from '../exceptions/DomainException';
import { Slug } from '../value-objects/Slug';
import { UniqueId } from '../value-objects/UniqueId';

/**
 * Post — Entity
 *
 * Core domain concept representing a content post.
 * Protects its own invariants inside the constructor and setters.
 *
 * Domain layer — imports only from domain/.
 */

export type PostStatus = 'draft' | 'published' | 'archived';

export interface PostProps {
  id: UniqueId;
  title: string;
  slug: Slug;
  content: string;
  authorId: UniqueId;
  status: PostStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class Post {
  private _id: UniqueId;
  private _title: string;
  private _slug: Slug;
  private _content: string;
  private _authorId: UniqueId;
  private _status: PostStatus;
  private _createdAt: Date;
  private _updatedAt: Date;

  private static readonly MIN_TITLE_LENGTH = 3;
  private static readonly MAX_TITLE_LENGTH = 200;

  constructor(props: PostProps) {
    Post.validateTitle(props.title);
    Post.validateContent(props.content);

    this._id = props.id;
    this._title = props.title;
    this._slug = props.slug;
    this._content = props.content;
    this._authorId = props.authorId;
    this._status = props.status;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ── Getters ───────────────────────────────────────────────────────────────

  get id(): UniqueId        { return this._id; }
  get title(): string       { return this._title; }
  get slug(): Slug          { return this._slug; }
  get content(): string     { return this._content; }
  get authorId(): UniqueId  { return this._authorId; }
  get status(): PostStatus  { return this._status; }
  get createdAt(): Date     { return this._createdAt; }
  get updatedAt(): Date     { return this._updatedAt; }

  // ── Domain behaviours ─────────────────────────────────────────────────────

  updateTitle(newTitle: string): void {
    Post.validateTitle(newTitle);
    this._title = newTitle;
    this._updatedAt = new Date();
  }

  updateContent(newContent: string): void {
    Post.validateContent(newContent);
    this._content = newContent;
    this._updatedAt = new Date();
  }

  publish(): void {
    if (this._status === 'archived') {
      throw new ValidationException('Cannot publish an archived post.');
    }
    this._status = 'published';
    this._updatedAt = new Date();
  }

  archive(): void {
    this._status = 'archived';
    this._updatedAt = new Date();
  }

  isPublished(): boolean {
    return this._status === 'published';
  }

  // ── Private invariant guards ──────────────────────────────────────────────

  private static validateTitle(title: string): void {
    if (title.trim().length < Post.MIN_TITLE_LENGTH) {
      throw new ValidationException(
        `Post title must be at least ${Post.MIN_TITLE_LENGTH} characters.`,
      );
    }
    if (title.trim().length > Post.MAX_TITLE_LENGTH) {
      throw new ValidationException(
        `Post title must be at most ${Post.MAX_TITLE_LENGTH} characters.`,
      );
    }
  }

  private static validateContent(content: string): void {
    if (!content || content.trim().length === 0) {
      throw new ValidationException('Post content cannot be empty.');
    }
  }
}

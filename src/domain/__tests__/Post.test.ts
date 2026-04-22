import { ValidationException } from '../exceptions/DomainException';
import { Post } from '../entities/Post';
import { Slug } from '../value-objects/Slug';
import { UniqueId } from '../value-objects/UniqueId';

function makePost(overrides: Partial<ConstructorParameters<typeof Post>[0]> = {}): Post {
  const now = new Date();
  return new Post({
    id: new UniqueId('post-1'),
    title: 'Hello World',
    slug: new Slug('hello-world'),
    content: 'This is some content.',
    authorId: new UniqueId('author-1'),
    status: 'draft',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  });
}

describe('Post (Entity)', () => {
  it('creates a valid draft post', () => {
    const post = makePost();
    expect(post.title).toBe('Hello World');
    expect(post.status).toBe('draft');
    expect(post.isPublished()).toBe(false);
  });

  it('throws if title is too short', () => {
    expect(() => makePost({ title: 'Hi' })).toThrow(ValidationException);
  });

  it('throws if content is empty', () => {
    expect(() => makePost({ content: '' })).toThrow(ValidationException);
  });

  it('publishes a draft post', () => {
    const post = makePost();
    post.publish();
    expect(post.status).toBe('published');
    expect(post.isPublished()).toBe(true);
  });

  it('archives a post', () => {
    const post = makePost();
    post.archive();
    expect(post.status).toBe('archived');
  });

  it('throws when publishing an archived post', () => {
    const post = makePost({ status: 'archived' });
    expect(() => post.publish()).toThrow(ValidationException);
  });

  it('updates the title', () => {
    const post = makePost();
    post.updateTitle('A New Title That Is Long Enough');
    expect(post.title).toBe('A New Title That Is Long Enough');
  });
});

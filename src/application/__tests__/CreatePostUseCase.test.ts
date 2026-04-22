import { NotFoundException } from '@/domain/exceptions/DomainException';
import { User } from '@/domain/entities/User';
import { Email } from '@/domain/value-objects/Email';
import { UniqueId } from '@/domain/value-objects/UniqueId';
import { InMemoryPostRepository } from '@/infrastructure/persistence/InMemoryPostRepository';
import { InMemoryUserRepository } from '@/infrastructure/persistence/InMemoryUserRepository';
import { CryptoIdGenerator } from '@/infrastructure/id/CryptoIdGenerator';

import { CreatePostUseCase } from '../use-cases/post/CreatePostUseCase';

function makeAuthor(role: 'admin' | 'author' | 'reader' = 'author'): User {
  const now = new Date();
  return new User({
    id: new UniqueId('user-1'),
    name: 'Alice',
    email: new Email('alice@example.com'),
    role,
    createdAt: now,
    updatedAt: now,
  });
}

describe('CreatePostUseCase', () => {
  let postRepo: InMemoryPostRepository;
  let userRepo: InMemoryUserRepository;
  let useCase: CreatePostUseCase;

  beforeEach(() => {
    postRepo = new InMemoryPostRepository();
    userRepo = new InMemoryUserRepository();
    useCase = new CreatePostUseCase(postRepo, userRepo, new CryptoIdGenerator());
  });

  it('creates a draft post and returns a PostDto', async () => {
    const author = makeAuthor();
    await userRepo.save(author);

    const dto = await useCase.execute({
      title: 'My First Post',
      content: 'Hello, world!',
      authorId: 'user-1',
    });

    expect(dto.title).toBe('My First Post');
    expect(dto.status).toBe('draft');
    expect(dto.slug).toBe('my-first-post');
    expect(dto.authorId).toBe('user-1');
    expect(typeof dto.id).toBe('string');
  });

  it('throws NotFoundException when author does not exist', async () => {
    await expect(
      useCase.execute({
        title: 'Post Title',
        content: 'Content here.',
        authorId: 'ghost-user',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('generates a unique slug when one already exists', async () => {
    const author = makeAuthor();
    await userRepo.save(author);

    await useCase.execute({ title: 'Duplicate Title', content: 'Content.', authorId: 'user-1' });
    const second = await useCase.execute({ title: 'Duplicate Title', content: 'More content.', authorId: 'user-1' });

    expect(second.slug).toBe('duplicate-title-2');
  });
});

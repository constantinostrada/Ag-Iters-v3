import { ValidationException } from '@/domain/exceptions/DomainException';
import { CryptoIdGenerator } from '@/infrastructure/id/CryptoIdGenerator';
import { InMemoryUserRepository } from '@/infrastructure/persistence/InMemoryUserRepository';

import { CreateUserUseCase } from '../use-cases/user/CreateUserUseCase';

describe('CreateUserUseCase', () => {
  let userRepo: InMemoryUserRepository;
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    userRepo = new InMemoryUserRepository();
    useCase = new CreateUserUseCase(userRepo, new CryptoIdGenerator());
  });

  it('creates a user and returns a UserDto', async () => {
    const dto = await useCase.execute({ name: 'Bob', email: 'bob@example.com' });
    expect(dto.name).toBe('Bob');
    expect(dto.email).toBe('bob@example.com');
    expect(dto.role).toBe('reader');
  });

  it('allows specifying a role', async () => {
    const dto = await useCase.execute({ name: 'Admin', email: 'admin@example.com', role: 'admin' });
    expect(dto.role).toBe('admin');
  });

  it('throws ValidationException when email is already in use', async () => {
    await useCase.execute({ name: 'Carol', email: 'carol@example.com' });
    await expect(
      useCase.execute({ name: 'Carol 2', email: 'carol@example.com' }),
    ).rejects.toThrow(ValidationException);
  });

  it('throws when the email format is invalid', async () => {
    await expect(
      useCase.execute({ name: 'Dave', email: 'not-an-email' }),
    ).rejects.toThrow();
  });
});

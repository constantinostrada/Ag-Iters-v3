import type { User } from '@/domain/entities/User';
import type { IUserRepository } from '@/domain/repositories/IUserRepository';
import type { Email } from '@/domain/value-objects/Email';
import type { UniqueId } from '@/domain/value-objects/UniqueId';

/**
 * InMemoryUserRepository — Infrastructure
 *
 * In-memory implementation of IUserRepository.
 *
 * Infrastructure layer — implements a domain interface; no business logic.
 */
export class InMemoryUserRepository implements IUserRepository {
  private readonly store = new Map<string, User>();

  async save(user: User): Promise<void> {
    this.store.set(user.id.value, user);
  }

  async findById(id: UniqueId): Promise<User | null> {
    return this.store.get(id.value) ?? null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    for (const user of this.store.values()) {
      if (user.email.equals(email)) {
        return user;
      }
    }
    return null;
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.store.values()).sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    );
  }

  async deleteById(id: UniqueId): Promise<void> {
    this.store.delete(id.value);
  }

  /** Test helper — clears the store between tests. */
  clear(): void {
    this.store.clear();
  }
}

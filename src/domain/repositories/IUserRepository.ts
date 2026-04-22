import type { User } from '../entities/User';
import type { Email } from '../value-objects/Email';
import type { UniqueId } from '../value-objects/UniqueId';

/**
 * IUserRepository — Repository Interface
 *
 * Describes WHAT persistence operations exist for User.
 *
 * Domain layer — imports only from domain/.
 */
export interface IUserRepository {
  /** Persist a new or updated User. */
  save(user: User): Promise<void>;

  /** Find a User by unique identifier. Returns null if not found. */
  findById(id: UniqueId): Promise<User | null>;

  /** Find a User by email address. Returns null if not found. */
  findByEmail(email: Email): Promise<User | null>;

  /** Return all Users in the system. */
  findAll(): Promise<User[]>;

  /** Delete a User by unique identifier. */
  deleteById(id: UniqueId): Promise<void>;
}

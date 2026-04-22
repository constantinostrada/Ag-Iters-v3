import { ValidationException } from '../exceptions/DomainException';
import { Email } from '../value-objects/Email';
import { UniqueId } from '../value-objects/UniqueId';

/**
 * User — Entity
 *
 * Represents an authenticated user in the domain.
 * Guards all identity and state invariants internally.
 *
 * Domain layer — imports only from domain/.
 */

export type UserRole = 'admin' | 'author' | 'reader';

export interface UserProps {
  id: UniqueId;
  name: string;
  email: Email;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  private _id: UniqueId;
  private _name: string;
  private _email: Email;
  private _role: UserRole;
  private _createdAt: Date;
  private _updatedAt: Date;

  private static readonly MIN_NAME_LENGTH = 2;

  constructor(props: UserProps) {
    User.validateName(props.name);

    this._id = props.id;
    this._name = props.name;
    this._email = props.email;
    this._role = props.role;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  // ── Getters ───────────────────────────────────────────────────────────────

  get id(): UniqueId      { return this._id; }
  get name(): string      { return this._name; }
  get email(): Email      { return this._email; }
  get role(): UserRole    { return this._role; }
  get createdAt(): Date   { return this._createdAt; }
  get updatedAt(): Date   { return this._updatedAt; }

  // ── Domain behaviours ─────────────────────────────────────────────────────

  updateName(newName: string): void {
    User.validateName(newName);
    this._name = newName;
    this._updatedAt = new Date();
  }

  promote(newRole: UserRole): void {
    if (this._role === newRole) {
      throw new ValidationException(`User already has role "${newRole}".`);
    }
    this._role = newRole;
    this._updatedAt = new Date();
  }

  isAdmin(): boolean {
    return this._role === 'admin';
  }

  canAuthor(): boolean {
    return this._role === 'admin' || this._role === 'author';
  }

  // ── Private invariant guards ──────────────────────────────────────────────

  private static validateName(name: string): void {
    if (name.trim().length < User.MIN_NAME_LENGTH) {
      throw new ValidationException(
        `User name must be at least ${User.MIN_NAME_LENGTH} characters.`,
      );
    }
  }
}

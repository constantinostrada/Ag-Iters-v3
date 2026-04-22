import { ValidationException } from '../exceptions/DomainException';

/**
 * UniqueId — Value Object
 *
 * Wraps a string identifier and enforces non-empty invariant.
 * Equality is by value, not by reference.
 *
 * Domain layer — imports only from domain/.
 */
export class UniqueId {
  private readonly _value: string;

  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new ValidationException('UniqueId cannot be empty.');
    }
    this._value = value.trim();
  }

  get value(): string {
    return this._value;
  }

  equals(other: UniqueId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}

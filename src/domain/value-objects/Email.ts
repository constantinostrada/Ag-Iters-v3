import { ValidationException } from '../exceptions/DomainException';

/**
 * Email — Value Object
 *
 * Immutable, case-normalised email address with format validation.
 * Equality is by value.
 *
 * Domain layer — imports only from domain/.
 */
export class Email {
  private readonly _value: string;

  private static readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  constructor(value: string) {
    const normalised = value.trim().toLowerCase();
    if (!Email.EMAIL_REGEX.test(normalised)) {
      throw new ValidationException(`"${value}" is not a valid email address.`);
    }
    this._value = normalised;
  }

  get value(): string {
    return this._value;
  }

  equals(other: Email): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}

import { ValidationException } from '../exceptions/DomainException';

/**
 * Slug — Value Object
 *
 * URL-friendly identifier string (lowercase, hyphens only).
 *
 * Domain layer — imports only from domain/.
 */
export class Slug {
  private readonly _value: string;

  private static readonly SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  constructor(value: string) {
    const trimmed = value.trim();
    if (!Slug.SLUG_REGEX.test(trimmed)) {
      throw new ValidationException(
        `"${value}" is not a valid slug. Use lowercase letters, numbers, and hyphens only.`,
      );
    }
    this._value = trimmed;
  }

  static fromRaw(raw: string): Slug {
    const slugified = raw
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    return new Slug(slugified);
  }

  get value(): string {
    return this._value;
  }

  equals(other: Slug): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}

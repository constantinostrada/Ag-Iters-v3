import { ValidationException } from '../exceptions/DomainException';

/**
 * Department — Value Object
 *
 * Immutable department name with a whitelist of known values so queries
 * can trust the value. Equality is by value.
 *
 * Domain layer — imports only from domain/.
 */
export type DepartmentValue =
  | 'Engineering'
  | 'Product'
  | 'Design'
  | 'Marketing'
  | 'Sales'
  | 'Support'
  | 'Operations'
  | 'Finance'
  | 'People';

const KNOWN_DEPARTMENTS: readonly DepartmentValue[] = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'Support',
  'Operations',
  'Finance',
  'People',
];

export class Department {
  private readonly _value: DepartmentValue;

  constructor(value: string) {
    const trimmed = value.trim();
    if (!KNOWN_DEPARTMENTS.includes(trimmed as DepartmentValue)) {
      throw new ValidationException(
        `"${value}" is not a valid department. Expected one of: ${KNOWN_DEPARTMENTS.join(', ')}.`,
      );
    }
    this._value = trimmed as DepartmentValue;
  }

  static readonly ALL: readonly DepartmentValue[] = KNOWN_DEPARTMENTS;

  get value(): DepartmentValue {
    return this._value;
  }

  equals(other: Department): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}

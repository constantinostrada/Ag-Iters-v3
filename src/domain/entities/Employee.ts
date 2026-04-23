import { ValidationException } from '../exceptions/DomainException';
import { Department } from '../value-objects/Department';
import { Email } from '../value-objects/Email';
import { UniqueId } from '../value-objects/UniqueId';

/**
 * Employee — Entity
 *
 * Represents an employee in the directory. Guards identity and
 * invariants (non-empty name/position) internally.
 *
 * Domain layer — imports only from domain/.
 */

export interface EmployeeProps {
  id: UniqueId;
  name: string;
  email: Email;
  department: Department;
  position: string;
  hiredAt: Date;
}

export class Employee {
  private readonly _id: UniqueId;
  private _name: string;
  private _email: Email;
  private _department: Department;
  private _position: string;
  private readonly _hiredAt: Date;

  private static readonly MIN_NAME_LENGTH = 2;
  private static readonly MIN_POSITION_LENGTH = 2;

  constructor(props: EmployeeProps) {
    Employee.validateName(props.name);
    Employee.validatePosition(props.position);

    this._id = props.id;
    this._name = props.name.trim();
    this._email = props.email;
    this._department = props.department;
    this._position = props.position.trim();
    this._hiredAt = props.hiredAt;
  }

  get id(): UniqueId            { return this._id; }
  get name(): string            { return this._name; }
  get email(): Email            { return this._email; }
  get department(): Department  { return this._department; }
  get position(): string        { return this._position; }
  get hiredAt(): Date           { return this._hiredAt; }

  /**
   * Case-insensitive substring match across the fields the directory
   * exposes to searchers. Lives on the entity because "what counts as
   * a match" is a domain rule, not a persistence concern.
   */
  matches(query: string): boolean {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) return true;
    const haystacks = [
      this._name,
      this._email.value,
      this._department.value,
      this._position,
    ];
    return haystacks.some((field) => field.toLowerCase().includes(needle));
  }

  private static validateName(name: string): void {
    if (name.trim().length < Employee.MIN_NAME_LENGTH) {
      throw new ValidationException(
        `Employee name must be at least ${Employee.MIN_NAME_LENGTH} characters.`,
      );
    }
  }

  private static validatePosition(position: string): void {
    if (position.trim().length < Employee.MIN_POSITION_LENGTH) {
      throw new ValidationException(
        `Employee position must be at least ${Employee.MIN_POSITION_LENGTH} characters.`,
      );
    }
  }
}

import type { Employee } from '../entities/Employee';
import type { Department } from '../value-objects/Department';
import type { UniqueId } from '../value-objects/UniqueId';

/**
 * IEmployeeRepository — Repository Interface
 *
 * Describes WHAT persistence operations exist for Employee.
 *
 * Domain layer — imports only from domain/.
 */
export interface EmployeeSearchCriteria {
  /** Case-insensitive free-text match across name/email/position/department. */
  query?: string;
  /** Optional department filter (exact match). */
  department?: Department;
  /** Max number of rows to return. */
  limit?: number;
}

export interface IEmployeeRepository {
  /** Persist a new or updated Employee. */
  save(employee: Employee): Promise<void>;

  /** Find an Employee by unique identifier. Returns null if not found. */
  findById(id: UniqueId): Promise<Employee | null>;

  /** Return all Employees. */
  findAll(): Promise<Employee[]>;

  /**
   * Return Employees matching the given criteria, ordered by name ascending.
   * An empty/whitespace query is treated as "no query" and matches all.
   */
  search(criteria: EmployeeSearchCriteria): Promise<Employee[]>;
}

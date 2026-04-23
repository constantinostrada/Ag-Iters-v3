import type { DepartmentValue } from '@/domain/value-objects/Department';

/**
 * EmployeeDto — Data Transfer Object
 *
 * Application layer — imports only from domain/ and application/.
 */
export interface EmployeeDto {
  id: string;
  name: string;
  email: string;
  department: DepartmentValue;
  position: string;
  hiredAt: string; // ISO-8601
}

// ── Input DTOs ────────────────────────────────────────────────────────────────

export interface SearchEmployeesInputDto {
  query?: string;
  department?: string;
  limit?: number;
}

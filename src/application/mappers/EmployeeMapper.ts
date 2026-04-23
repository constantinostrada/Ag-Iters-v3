import type { Employee } from '@/domain/entities/Employee';

import type { EmployeeDto } from '../dtos/EmployeeDto';

/**
 * EmployeeMapper — Application Mapper
 *
 * Converts domain Employee entities into EmployeeDtos.
 *
 * Application layer — imports from domain/ and application/.
 */
export class EmployeeMapper {
  static toDto(employee: Employee): EmployeeDto {
    return {
      id: employee.id.value,
      name: employee.name,
      email: employee.email.value,
      department: employee.department.value,
      position: employee.position,
      hiredAt: employee.hiredAt.toISOString(),
    };
  }

  static toDtoList(employees: Employee[]): EmployeeDto[] {
    return employees.map(EmployeeMapper.toDto);
  }
}

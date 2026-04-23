import type { IEmployeeRepository } from '@/domain/repositories/IEmployeeRepository';
import { Department } from '@/domain/value-objects/Department';

import type { EmployeeDto, SearchEmployeesInputDto } from '../../dtos/EmployeeDto';
import { EmployeeMapper } from '../../mappers/EmployeeMapper';

/**
 * SearchEmployeesUseCase
 *
 * Returns employees matching a free-text query and/or department filter.
 *
 * Application layer.
 */
export class SearchEmployeesUseCase {
  private static readonly DEFAULT_LIMIT = 50;
  private static readonly MAX_LIMIT = 200;

  constructor(private readonly employeeRepository: IEmployeeRepository) {}

  async execute(dto: SearchEmployeesInputDto): Promise<EmployeeDto[]> {
    const query = dto.query?.trim();
    const department =
      dto.department && dto.department.trim().length > 0
        ? new Department(dto.department)
        : undefined;

    const limit = Math.min(
      Math.max(1, dto.limit ?? SearchEmployeesUseCase.DEFAULT_LIMIT),
      SearchEmployeesUseCase.MAX_LIMIT,
    );

    const employees = await this.employeeRepository.search({
      ...(query && query.length > 0 ? { query } : {}),
      ...(department ? { department } : {}),
      limit,
    });

    return EmployeeMapper.toDtoList(employees);
  }
}

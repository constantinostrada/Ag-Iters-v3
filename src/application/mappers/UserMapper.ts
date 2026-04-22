import type { User } from '@/domain/entities/User';

import type { UserDto } from '../dtos/UserDto';

/**
 * UserMapper — Application Mapper
 *
 * Converts domain User entities into UserDtos.
 *
 * Application layer — imports from domain/ and application/.
 */
export class UserMapper {
  static toDto(user: User): UserDto {
    return {
      id: user.id.value,
      name: user.name,
      email: user.email.value,
      role: user.role,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }

  static toDtoList(users: User[]): UserDto[] {
    return users.map(UserMapper.toDto);
  }
}

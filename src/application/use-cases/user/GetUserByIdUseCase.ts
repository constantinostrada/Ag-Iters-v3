import { NotFoundException } from '@/domain/exceptions/DomainException';
import type { IUserRepository } from '@/domain/repositories/IUserRepository';
import { UniqueId } from '@/domain/value-objects/UniqueId';

import type { GetUserByIdInputDto, UserDto } from '../../dtos/UserDto';
import { UserMapper } from '../../mappers/UserMapper';

/**
 * GetUserByIdUseCase
 *
 * Fetches a single user by ID and returns a DTO.
 *
 * Application layer.
 */
export class GetUserByIdUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(dto: GetUserByIdInputDto): Promise<UserDto> {
    const id = new UniqueId(dto.id);
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User', dto.id);
    }

    return UserMapper.toDto(user);
  }
}

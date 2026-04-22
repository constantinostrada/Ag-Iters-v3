import { User } from '@/domain/entities/User';
import { ValidationException } from '@/domain/exceptions/DomainException';
import type { IUserRepository } from '@/domain/repositories/IUserRepository';
import { Email } from '@/domain/value-objects/Email';
import { UniqueId } from '@/domain/value-objects/UniqueId';

import type { CreateUserInputDto, UserDto } from '../../dtos/UserDto';
import { UserMapper } from '../../mappers/UserMapper';
import type { IIdGenerator } from '../../ports/IIdGenerator';

/**
 * CreateUserUseCase
 *
 * Validates uniqueness of email, constructs User entity, persists, returns DTO.
 *
 * Application layer.
 */
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(dto: CreateUserInputDto): Promise<UserDto> {
    // 1. Construct the Email value object (validates format)
    const email = new Email(dto.email);

    // 2. Check uniqueness
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ValidationException(`Email "${dto.email}" is already in use.`);
    }

    // 3. Build entity
    const now = new Date();
    const user = new User({
      id: new UniqueId(this.idGenerator.generate()),
      name: dto.name,
      email,
      role: dto.role ?? 'reader',
      createdAt: now,
      updatedAt: now,
    });

    // 4. Persist
    await this.userRepository.save(user);

    // 5. Return DTO
    return UserMapper.toDto(user);
  }
}

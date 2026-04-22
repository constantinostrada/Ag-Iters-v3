/**
 * UserDto — Data Transfer Object
 *
 * Application layer — imports only from domain/ and application/.
 */
export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'author' | 'reader';
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}

// ── Input DTOs ────────────────────────────────────────────────────────────────

export interface CreateUserInputDto {
  name: string;
  email: string;
  role?: 'admin' | 'author' | 'reader';
}

export interface GetUserByIdInputDto {
  id: string;
}

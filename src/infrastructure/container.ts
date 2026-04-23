import { SearchEmployeesUseCase } from '@/application/use-cases/employee/SearchEmployeesUseCase';
import { CreatePostUseCase } from '@/application/use-cases/post/CreatePostUseCase';
import { GetPostBySlugUseCase } from '@/application/use-cases/post/GetPostBySlugUseCase';
import { ListPublishedPostsUseCase } from '@/application/use-cases/post/ListPublishedPostsUseCase';
import { PublishPostUseCase } from '@/application/use-cases/post/PublishPostUseCase';
import { CreateUserUseCase } from '@/application/use-cases/user/CreateUserUseCase';
import { GetUserByIdUseCase } from '@/application/use-cases/user/GetUserByIdUseCase';

import { CryptoIdGenerator } from './id/CryptoIdGenerator';
import { InMemoryEmployeeRepository } from './persistence/InMemoryEmployeeRepository';
import { InMemoryPostRepository } from './persistence/InMemoryPostRepository';
import { InMemoryUserRepository } from './persistence/InMemoryUserRepository';

/**
 * container.ts — Infrastructure / Composition Root
 *
 * Wires together all concrete implementations and use cases.
 * This is the ONLY place that knows about concrete infrastructure classes.
 * Interfaces layer imports from here; it never touches infrastructure directly.
 *
 * ⚠️  In a production app replace the in-memory repositories with real DB
 *     implementations and wire environment config here.
 *
 * Infrastructure layer.
 */

// ── Singletons ────────────────────────────────────────────────────────────────

const idGenerator = new CryptoIdGenerator();
const postRepository = new InMemoryPostRepository();
const userRepository = new InMemoryUserRepository();
const employeeRepository = new InMemoryEmployeeRepository();

// ── Use Case Factories ────────────────────────────────────────────────────────

export function makeCreatePostUseCase(): CreatePostUseCase {
  return new CreatePostUseCase(postRepository, userRepository, idGenerator);
}

export function makeGetPostBySlugUseCase(): GetPostBySlugUseCase {
  return new GetPostBySlugUseCase(postRepository);
}

export function makeListPublishedPostsUseCase(): ListPublishedPostsUseCase {
  return new ListPublishedPostsUseCase(postRepository);
}

export function makePublishPostUseCase(): PublishPostUseCase {
  return new PublishPostUseCase(postRepository);
}

export function makeCreateUserUseCase(): CreateUserUseCase {
  return new CreateUserUseCase(userRepository, idGenerator);
}

export function makeGetUserByIdUseCase(): GetUserByIdUseCase {
  return new GetUserByIdUseCase(userRepository);
}

export function makeSearchEmployeesUseCase(): SearchEmployeesUseCase {
  return new SearchEmployeesUseCase(employeeRepository);
}

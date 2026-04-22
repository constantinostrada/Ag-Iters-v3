import { randomUUID } from 'crypto';

import type { IIdGenerator } from '@/application/ports/IIdGenerator';

/**
 * CryptoIdGenerator — Infrastructure
 *
 * Implements IIdGenerator using Node's built-in crypto.randomUUID().
 * No external dependency required.
 *
 * Infrastructure layer — implements an application port.
 */
export class CryptoIdGenerator implements IIdGenerator {
  generate(): string {
    return randomUUID();
  }
}

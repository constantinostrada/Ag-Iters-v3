/**
 * IIdGenerator — Application Port
 *
 * Abstraction over ID generation (e.g. uuid, nanoid, cuid).
 * Infrastructure provides the implementation.
 *
 * Application layer.
 */
export interface IIdGenerator {
  generate(): string;
}

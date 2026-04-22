/**
 * Base class for all domain-level exceptions.
 * Domain layer — no imports from outer layers.
 */
export class DomainException extends Error {
  public readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'DomainException';
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationException extends DomainException {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationException';
  }
}

export class NotFoundException extends DomainException {
  constructor(resource: string, id: string) {
    super(`${resource} with id "${id}" was not found.`, 'NOT_FOUND');
    this.name = 'NotFoundException';
  }
}

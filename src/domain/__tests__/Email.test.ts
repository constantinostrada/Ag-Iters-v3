import { ValidationException } from '../exceptions/DomainException';
import { Email } from '../value-objects/Email';

describe('Email (Value Object)', () => {
  it('creates a valid email', () => {
    const email = new Email('User@Example.COM');
    expect(email.value).toBe('user@example.com');
  });

  it('normalises to lowercase', () => {
    const email = new Email('HELLO@WORLD.IO');
    expect(email.value).toBe('hello@world.io');
  });

  it('throws ValidationException for an invalid email', () => {
    expect(() => new Email('not-an-email')).toThrow(ValidationException);
  });

  it('throws for an email without a domain', () => {
    expect(() => new Email('user@')).toThrow(ValidationException);
  });

  it('considers two emails with the same address equal', () => {
    const a = new Email('a@b.com');
    const b = new Email('A@B.COM');
    expect(a.equals(b)).toBe(true);
  });
});

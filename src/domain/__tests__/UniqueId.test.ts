import { ValidationException } from '../exceptions/DomainException';
import { UniqueId } from '../value-objects/UniqueId';

describe('UniqueId (Value Object)', () => {
  it('creates a valid UniqueId from a non-empty string', () => {
    const id = new UniqueId('abc-123');
    expect(id.value).toBe('abc-123');
  });

  it('trims surrounding whitespace', () => {
    const id = new UniqueId('  abc-123  ');
    expect(id.value).toBe('abc-123');
  });

  it('throws ValidationException for an empty string', () => {
    expect(() => new UniqueId('')).toThrow(ValidationException);
  });

  it('throws ValidationException for a whitespace-only string', () => {
    expect(() => new UniqueId('   ')).toThrow(ValidationException);
  });

  it('considers two ids with the same value equal', () => {
    const a = new UniqueId('same');
    const b = new UniqueId('same');
    expect(a.equals(b)).toBe(true);
  });

  it('considers two ids with different values not equal', () => {
    const a = new UniqueId('foo');
    const b = new UniqueId('bar');
    expect(a.equals(b)).toBe(false);
  });

  it('toString returns the underlying value', () => {
    const id = new UniqueId('hello');
    expect(id.toString()).toBe('hello');
  });
});

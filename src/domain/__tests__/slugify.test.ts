import { slugify } from '../services/slugify';

describe('slugify', () => {
  it('lowercases input', () => {
    expect(slugify('Hello')).toBe('hello');
  });

  it('replaces spaces with hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world');
  });

  it('collapses runs of non-alphanumeric characters into a single hyphen', () => {
    expect(slugify('hello   world!!!foo')).toBe('hello-world-foo');
  });

  it('trims leading and trailing hyphens', () => {
    expect(slugify('  hello world  ')).toBe('hello-world');
    expect(slugify('---hello---')).toBe('hello');
  });

  it('strips diacritics when strip_accents is true', () => {
    expect(slugify('Café Déjà Vu', { strip_accents: true })).toBe(
      'cafe-deja-vu',
    );
    expect(slugify('Mañana', { strip_accents: true })).toBe('manana');
  });

  it('removes punctuation', () => {
    expect(slugify("What's up, Doc?")).toBe('what-s-up-doc');
  });

  it('keeps digits', () => {
    expect(slugify('Top 10 Tips')).toBe('top-10-tips');
  });

  it('returns an empty string for input with no alphanumerics', () => {
    expect(slugify('!!!')).toBe('');
    expect(slugify('   ')).toBe('');
  });

  it('is idempotent on already-slugified strings', () => {
    const once = slugify('Hello, World!');
    expect(slugify(once)).toBe(once);
  });

  it('truncates the result to max_length and drops any trailing hyphen', () => {
    expect(slugify('hello world foo bar', { max_length: 11 })).toBe(
      'hello-world',
    );
    // Cutting mid-word leaves a dangling hyphen that must be trimmed:
    expect(slugify('hello world', { max_length: 6 })).toBe('hello');
    expect(slugify('short', { max_length: 50 })).toBe('short');
  });

  it('only strips accents when strip_accents is true (opt-in)', () => {
    expect(slugify('Café', { strip_accents: true })).toBe('cafe');
    // Without the flag, accented characters are treated as non-alphanumerics
    // and collapsed into hyphens, then trimmed.
    expect(slugify('Café')).toBe('caf');
  });
});

/**
 * slugify — Domain utility
 *
 * Converts an arbitrary string into a URL-friendly slug:
 *   - lowercases
 *   - replaces any non-alphanumeric run with a single hyphen
 *   - trims leading and trailing hyphens
 *
 * Options:
 *   - strip_accents: when true, NFKD-normalise and drop combining marks first
 *     (á→a, é→e, í→i, ó→o, ú→u, ñ→n, ü→u, and other diacritics).
 *   - max_length:    truncate the final result to this many characters; any
 *     trailing hyphen left by the cut is trimmed.
 *
 * Pure function, no external dependencies — safe for the domain layer.
 */
export interface SlugifyOptions {
  max_length?: number;
  strip_accents?: boolean;
}

export function slugify(input: string, opts: SlugifyOptions = {}): string {
  let s = input;

  if (opts.strip_accents) {
    s = s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
  }

  s = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (opts.max_length !== undefined && s.length > opts.max_length) {
    s = s.slice(0, opts.max_length).replace(/-+$/g, '');
  }

  return s;
}

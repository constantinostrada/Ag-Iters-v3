/**
 * chunk — Domain utility
 *
 * Splits an array into consecutive sub-arrays of at most `size` elements.
 * The final chunk may be shorter than `size` if the input length is not
 * an exact multiple. An empty input produces an empty result.
 *
 * Pure function, no external dependencies — safe for the domain layer.
 */
export function chunk<T>(input: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error('chunk: "size" must be a positive integer');
  }

  const result: T[][] = [];
  for (let i = 0; i < input.length; i += size) {
    result.push(input.slice(i, i + size));
  }
  return result;
}

/**
 * chunkWhile — Domain utility
 *
 * Groups consecutive elements while `predicate(prev, curr)` returns true.
 * A new chunk is started whenever the predicate returns false.
 *
 * Example:
 *   chunkWhile([1, 2, 5, 6, 9], (a, b) => b - a <= 1)
 *   // => [[1, 2], [5, 6], [9]]
 *
 * Pure function, no external dependencies — safe for the domain layer.
 */
export function chunkWhile<T>(
  input: readonly T[],
  predicate: (prev: T, curr: T) => boolean,
): T[][] {
  const result: T[][] = [];
  let current: T[] = [];

  for (let i = 0; i < input.length; i++) {
    const item = input[i] as T;
    if (current.length === 0 || predicate(current[current.length - 1] as T, item)) {
      current.push(item);
    } else {
      result.push(current);
      current = [item];
    }
  }

  if (current.length > 0) {
    result.push(current);
  }

  return result;
}

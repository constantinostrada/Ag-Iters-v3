import { chunk, chunkWhile } from '../services/chunk';

describe('chunk', () => {
  it('splits an array into sub-arrays of the given size', () => {
    expect(chunk([1, 2, 3, 4, 5, 6], 2)).toEqual([[1, 2], [3, 4], [5, 6]]);
    expect(chunk([1, 2, 3, 4, 5, 6], 3)).toEqual([[1, 2, 3], [4, 5, 6]]);
  });

  it('leaves a shorter final chunk when the length is not an exact multiple', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk(['a', 'b', 'c', 'd', 'e', 'f', 'g'], 3)).toEqual([
      ['a', 'b', 'c'],
      ['d', 'e', 'f'],
      ['g'],
    ]);
  });

  it('returns a single chunk when size is greater than the array length', () => {
    expect(chunk([1, 2, 3], 10)).toEqual([[1, 2, 3]]);
  });

  it('returns a chunk per element when size is 1', () => {
    expect(chunk([1, 2, 3], 1)).toEqual([[1], [2], [3]]);
  });

  it('returns an empty array for an empty input', () => {
    expect(chunk([], 3)).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const input = [1, 2, 3, 4];
    const snapshot = [...input];
    chunk(input, 2);
    expect(input).toEqual(snapshot);
  });

  it('produces shallow copies — nested references are shared', () => {
    const a = { id: 1 };
    const b = { id: 2 };
    const result = chunk([a, b], 2);
    expect(result[0]?.[0]).toBe(a);
    expect(result[0]?.[1]).toBe(b);
  });

  it('throws when size is zero', () => {
    expect(() => chunk([1, 2, 3], 0)).toThrow(
      'chunk: "size" must be a positive integer',
    );
  });

  it('throws when size is negative', () => {
    expect(() => chunk([1, 2, 3], -1)).toThrow(
      'chunk: "size" must be a positive integer',
    );
  });

  it('throws when size is not an integer', () => {
    expect(() => chunk([1, 2, 3], 1.5)).toThrow(
      'chunk: "size" must be a positive integer',
    );
    expect(() => chunk([1, 2, 3], NaN)).toThrow(
      'chunk: "size" must be a positive integer',
    );
  });
});

describe('chunkWhile', () => {
  it('groups consecutive elements while the predicate holds', () => {
    expect(chunkWhile([1, 2, 5, 6, 9], (a, b) => b - a <= 1)).toEqual([
      [1, 2],
      [5, 6],
      [9],
    ]);
  });

  it('returns an empty array for an empty input and never calls the predicate', () => {
    const predicate = jest.fn<boolean, [number, number]>();
    expect(chunkWhile<number>([], predicate)).toEqual([]);
    expect(predicate).not.toHaveBeenCalled();
  });
});

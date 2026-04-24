import { retry } from '../services/retry';

describe('retry', () => {
  it('returns the result on the first successful attempt without retrying', async () => {
    const fn = jest.fn().mockResolvedValue('ok');

    const result = await retry(fn);

    expect(result).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries on failure and returns the eventual success value', async () => {
    const fn = jest
      .fn<Promise<string>, []>()
      .mockRejectedValueOnce(new Error('boom'))
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce('ok');

    const result = await retry(fn, { retries: 3 });

    expect(result).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('throws the last error after exhausting all retries', async () => {
    const error = new Error('still failing');
    const fn = jest.fn().mockRejectedValue(error);

    await expect(retry(fn, { retries: 2 })).rejects.toBe(error);
    expect(fn).toHaveBeenCalledTimes(3); // 1 initial + 2 retries
  });

  it('respects the shouldRetry predicate and stops early when it returns false', async () => {
    const error = new Error('fatal');
    const fn = jest.fn().mockRejectedValue(error);
    const shouldRetry = jest.fn().mockReturnValue(false);

    await expect(retry(fn, { retries: 5, shouldRetry })).rejects.toBe(error);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(shouldRetry).toHaveBeenCalledWith(error, 1);
  });

  it('invokes the onRetry callback with error and attempt number', async () => {
    const error = new Error('transient');
    const fn = jest
      .fn<Promise<string>, []>()
      .mockRejectedValueOnce(error)
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce('ok');
    const onRetry = jest.fn();

    await retry(fn, { retries: 3, onRetry });

    expect(onRetry).toHaveBeenCalledTimes(2);
    expect(onRetry).toHaveBeenNthCalledWith(1, error, 1);
    expect(onRetry).toHaveBeenNthCalledWith(2, error, 2);
  });

  it('waits delayMs between retries', async () => {
    jest.useFakeTimers();
    try {
      const fn = jest
        .fn<Promise<string>, []>()
        .mockRejectedValueOnce(new Error('boom'))
        .mockResolvedValueOnce('ok');

      const promise = retry(fn, { retries: 1, delayMs: 500 });

      // Allow the initial rejected attempt to run.
      await Promise.resolve();
      await Promise.resolve();

      expect(fn).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(500);

      await expect(promise).resolves.toBe('ok');
      expect(fn).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });

  it('throws when retries is negative', async () => {
    const fn = jest.fn().mockResolvedValue('ok');
    await expect(retry(fn, { retries: -1 })).rejects.toThrow(
      'retry: "retries" must be >= 0',
    );
    expect(fn).not.toHaveBeenCalled();
  });

  it('throws when delayMs is negative', async () => {
    const fn = jest.fn().mockResolvedValue('ok');
    await expect(retry(fn, { delayMs: -1 })).rejects.toThrow(
      'retry: "delayMs" must be >= 0',
    );
    expect(fn).not.toHaveBeenCalled();
  });
});

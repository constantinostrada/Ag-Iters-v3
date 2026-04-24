export interface RetryOptions {
  /** Number of retry attempts AFTER the initial call. Default: 3. */
  retries?: number;
  /** Delay in milliseconds between attempts. Default: 0. */
  delayMs?: number;
  /** Predicate deciding whether a thrown error is retryable. Default: always retry. */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Hook invoked before each retry (attempt starts at 1 for the first retry). */
  onRetry?: (error: unknown, attempt: number) => void;
}

export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    retries = 3,
    delayMs = 0,
    shouldRetry = () => true,
    onRetry,
  } = options;

  if (retries < 0) {
    throw new Error('retry: "retries" must be >= 0');
  }
  if (delayMs < 0) {
    throw new Error('retry: "delayMs" must be >= 0');
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      const isLastAttempt = attempt === retries;
      if (isLastAttempt || !shouldRetry(error, attempt + 1)) {
        throw error;
      }

      onRetry?.(error, attempt + 1);

      if (delayMs > 0) {
        await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}

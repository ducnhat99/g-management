import { describe, expect, it } from 'vitest';
import { ApiError, ApiUnreachableError } from './api-client';
import { WAKE_UP_DELAYS_MS, isWakingUp, queryRetryDelay, shouldRetryQuery } from './query-retry';

const unreachable = new ApiUnreachableError(new TypeError('Failed to fetch'));

/** Total wait and number of retries before the query gives up. */
function retriesFor(error: Error) {
  let count = 0;
  let waited = 0;
  while (shouldRetryQuery(count, error)) waited += queryRetryDelay(count++, error);
  return { count, waited };
}

describe('query retry policy', () => {
  it('keeps trying an unreachable API long enough for it to wake up, with few requests', () => {
    const { count, waited } = retriesFor(unreachable);
    expect(count).toBe(WAKE_UP_DELAYS_MS.length);
    expect(waited).toBeGreaterThanOrEqual(90_000);
  });

  it('retries a 5xx once and never a 4xx', () => {
    expect(retriesFor(new ApiError(500, null, 'x'))).toEqual({ count: 1, waited: 1_000 });
    expect(retriesFor(new ApiError(429, null, 'x')).count).toBe(0);
  });

  it('isWakingUp only while pending after an unreachable attempt', () => {
    expect(isWakingUp({ isPending: true, failureReason: unreachable })).toBe(true);
    expect(isWakingUp({ isPending: true, failureReason: null })).toBe(false);
    expect(isWakingUp({ isPending: false, failureReason: unreachable })).toBe(false);
  });
});

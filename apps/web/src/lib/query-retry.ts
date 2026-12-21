import { ApiError, ApiUnreachableError } from './api-client';

/**
 * Waits between attempts while the API host is unreachable: about 95 s in total, because Render's
 * free plan needs about a minute to wake up. Spaced out on purpose: Render also rate-limits
 * requests to a sleeping service, so quick retries make it worse.
 */
export const WAKE_UP_DELAYS_MS = [3_000, 7_000, 15_000, 20_000, 25_000, 25_000];

/** TanStack Query `retry`: wait for a sleeping API, retry a 5xx once; a 4xx will not fix itself. */
export function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (error instanceof ApiUnreachableError) return failureCount < WAKE_UP_DELAYS_MS.length;
  if (error instanceof ApiError && error.status < 500) return false;
  return failureCount < 1;
}

/** TanStack Query `retryDelay`. */
export function queryRetryDelay(failureCount: number, error: Error): number {
  if (error instanceof ApiUnreachableError) return WAKE_UP_DELAYS_MS[failureCount] ?? 25_000;
  return 1_000;
}

/** True while a query is still loading because the API did not answer the last attempt. */
export function isWakingUp(query: { isPending: boolean; failureReason: Error | null }): boolean {
  return query.isPending && query.failureReason instanceof ApiUnreachableError;
}

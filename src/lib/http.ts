/**
 * Small, dependency-free HTTP helpers used at build time to pull external data.
 */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly url: string,
  ) {
    super(`Request to ${url} failed with HTTP ${status}`);
    this.name = 'HttpError';
  }

  get retryable(): boolean {
    return this.status === 408 || this.status === 429 || this.status >= 500;
  }
}

export interface FetchOptions {
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * GETs a URL and returns the body as text. Each attempt (including reading the body)
 * has its own timeout; transient failures are retried with exponential backoff.
 */
export async function fetchText(
  url: string,
  { timeoutMs = 10_000, retries = 2, headers }: FetchOptions = {},
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) throw new HttpError(response.status, url);
      return await response.text();
    } catch (error) {
      if (error instanceof HttpError && !error.retryable) throw error;
      lastError = error;
    }
    if (attempt < retries) await sleep(500 * 2 ** attempt);
  }

  throw lastError;
}

/** Like `fetchText`, but parses the body as JSON. Validate the result with a schema. */
export async function fetchJson(url: string, options: FetchOptions = {}): Promise<unknown> {
  const body = await fetchText(url, {
    ...options,
    headers: { Accept: 'application/json', ...options.headers },
  });
  return JSON.parse(body);
}

/**
 * Runs a data loader and falls back to `fallback` on failure so a flaky third-party
 * API never takes the whole site down. Set `STRICT_DATA_FETCH=true` to fail the build instead.
 */
export async function withFallback<T>(source: string, loader: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await loader();
  } catch (error) {
    if (process.env.STRICT_DATA_FETCH === 'true') throw error;
    const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : '';
    const reason = (error instanceof Error ? error.message : String(error)) + cause;
    console.warn(`[data] ${source} unavailable, using fallback. Reason: ${reason}`);
    return fallback;
  }
}

/** Caches a zero-argument async function so each source is fetched once per build. */
export function once<T>(fn: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | undefined;
  return () => (promise ??= fn());
}

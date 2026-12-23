type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;
const MAX_TRACKED_KEYS = 2000;

declare global {
  // eslint-disable-next-line no-var
  var _adminLoginRateLimit: Map<string, RateLimitEntry> | undefined;
}

const store = globalThis._adminLoginRateLimit ?? new Map<string, RateLimitEntry>();
globalThis._adminLoginRateLimit = store;

function pruneExpiredEntries(now: number) {
  if (store.size <= MAX_TRACKED_KEYS) {
    return;
  }
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
  // Evict oldest keys if still above cap
  if (store.size > MAX_TRACKED_KEYS) {
    const excess = store.size - MAX_TRACKED_KEYS;
    let removed = 0;
    for (const key of store.keys()) {
      store.delete(key);
      removed++;
      if (removed >= excess) break;
    }
  }
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    if (entry) {
      store.delete(key);
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(key: string): void {
  const now = Date.now();
  pruneExpiredEntries(now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  existing.count += 1;
  store.set(key, existing);
}

export function clearLoginRateLimit(key: string): void {
  store.delete(key);
}

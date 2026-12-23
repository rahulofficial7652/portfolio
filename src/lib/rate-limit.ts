type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const MAX_TRACKED_KEYS = 2000;

declare global {
  // eslint-disable-next-line no-var
  var _rateLimitStores: Map<string, Map<string, RateLimitEntry>> | undefined;
}

const stores =
  globalThis._rateLimitStores ?? new Map<string, Map<string, RateLimitEntry>>();
globalThis._rateLimitStores = stores;

function getStore(namespace: string): Map<string, RateLimitEntry> {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map<string, RateLimitEntry>();
    stores.set(namespace, store);
  }
  return store;
}

function pruneExpiredEntries(store: Map<string, RateLimitEntry>, now: number) {
  if (store.size <= MAX_TRACKED_KEYS) {
    return;
  }
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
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

export function checkRateLimit(
  namespace: string,
  key: string,
  maxAttempts: number
): { allowed: boolean; retryAfterSeconds: number } {
  const store = getStore(namespace);
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    if (entry) {
      store.delete(key);
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordRateLimitHit(
  namespace: string,
  key: string,
  windowMs: number
): void {
  const store = getStore(namespace);
  const now = Date.now();
  pruneExpiredEntries(store, now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  existing.count += 1;
  store.set(key, existing);
}

export function clearRateLimit(namespace: string, key: string): void {
  getStore(namespace).delete(key);
}

// Login-specific helpers (5 failed attempts / 15 minutes)
const LOGIN_NS = 'admin-login';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;

export function checkLoginRateLimit(key: string) {
  return checkRateLimit(LOGIN_NS, key, LOGIN_MAX_ATTEMPTS);
}

export function recordFailedLoginAttempt(key: string): void {
  recordRateLimitHit(LOGIN_NS, key, LOGIN_WINDOW_MS);
}

export function clearLoginRateLimit(key: string): void {
  clearRateLimit(LOGIN_NS, key);
}

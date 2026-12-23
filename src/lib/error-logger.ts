/**
 * Logs structured, detailed exception diagnostics to the server terminal.
 * Intended for server-side use only — never send raw stack traces to clients.
 */
export function logDetailedServerError(
  context: string,
  error: unknown,
  meta?: Record<string, unknown>
): void {
  const timestamp = new Date().toISOString();
  const divider = '═'.repeat(60);

  if (error instanceof Error) {
    const extra = error as Error & { code?: string | number; keyPattern?: Record<string, unknown> };
    console.error(
      `\n${divider}\n` +
        `[ERROR] ${timestamp}\n` +
        `Context : ${context}\n` +
        `Type    : ${error.name}\n` +
        `Message : ${error.message}\n` +
        (extra.code !== undefined ? `Code    : ${String(extra.code)}\n` : '') +
        (extra.keyPattern ? `Keys    : ${JSON.stringify(extra.keyPattern)}\n` : '') +
        (meta ? `Meta    : ${JSON.stringify(meta)}\n` : '') +
        `Stack   :\n${error.stack || '(no stack trace)'}\n` +
        `${divider}\n`
    );
    return;
  }

  console.error(
    `\n${divider}\n` +
      `[ERROR] ${timestamp}\n` +
      `Context : ${context}\n` +
      `Value   : ${typeof error === 'object' ? JSON.stringify(error) : String(error)}\n` +
      (meta ? `Meta    : ${JSON.stringify(meta)}\n` : '') +
      `${divider}\n`
  );
}

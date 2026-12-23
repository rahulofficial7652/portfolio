'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-neutral-950 p-6 text-neutral-100 font-sans">
        <div className="max-w-md w-full rounded-2xl border border-red-500/30 bg-neutral-900 p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Application Error</h1>
          <p className="text-sm text-neutral-400">
            A critical error occurred while loading the application.
          </p>
          {error.digest ? (
            <p className="text-xs font-mono text-neutral-500">Ref: {error.digest}</p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-md bg-white px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
          >
            Reload App
          </button>
        </div>
      </body>
    </html>
  );
}

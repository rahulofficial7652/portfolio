'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';

function getCleanClientMessage(reason: unknown): string {
  if (reason instanceof Error) {
    if (reason.message.includes('Failed to fetch')) {
      return 'Network error. Please check your internet connection.';
    }
    return reason.message || 'An unexpected error occurred.';
  }
  if (typeof reason === 'string' && reason.trim()) {
    return reason.trim();
  }
  return 'An unexpected error occurred.';
}

/**
 * Global client-side exception listener:
 * - Prints full error details to the console for debugging.
 * - Shows a clean Sonner toast notification on the UI.
 */
export function GlobalErrorListener() {
  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      console.error('[Global Error]', {
        message: event.message,
        source: event.filename,
        line: event.lineno,
        column: event.colno,
        error: event.error,
      });

      const cleanMessage = getCleanClientMessage(event.error ?? event.message);
      toast.error('Unexpected Error', {
        description: cleanMessage,
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('[Unhandled Promise Rejection]', event.reason);
      toast.error('Request Error', {
        description: getCleanClientMessage(event.reason),
      });
    };

    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  return null;
}

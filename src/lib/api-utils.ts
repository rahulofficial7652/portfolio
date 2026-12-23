import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { logDetailedServerError } from './error-logger';

function formatZodMessage(error: ZodError): string {
  const firstIssue = error.issues[0];
  if (!firstIssue) {
    return 'Please check your input and try again.';
  }
  const field = firstIssue.path.join('.');
  if (field) {
    const label = field
      .replace(/([A-Z])/g, ' $1')
      .replace(/\./g, ' → ')
      .replace(/^./, (c) => c.toUpperCase());
    return `${label}: ${firstIssue.message}`;
  }
  return firstIssue.message;
}

/**
 * Global API exception handler:
 * - Prints full structured error details in the server terminal.
 * - Returns an exact, clean HTTP JSON message safe for Sonner toasts on the UI.
 */
export function handleApiError(error: unknown, context = 'API'): NextResponse {
  logDetailedServerError(context, error);

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: formatZodMessage(error),
        fieldErrors: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (error instanceof mongoose.Error.CastError) {
    return NextResponse.json(
      { error: `Invalid ${error.path || 'resource'} ID format.` },
      { status: 400 }
    );
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const firstErr = Object.values(error.errors)[0];
    return NextResponse.json(
      { error: firstErr?.message || 'Database validation failed.' },
      { status: 400 }
    );
  }

  if (typeof error === 'object' && error !== null && 'code' in error) {
    const errWithCode = error as { code?: number; keyPattern?: Record<string, unknown> };

    if (errWithCode.code === 11000) {
      const duplicateField = errWithCode.keyPattern
        ? Object.keys(errWithCode.keyPattern)[0]
        : 'slug';
      return NextResponse.json(
        { error: `A record with this ${duplicateField} already exists.` },
        { status: 409 }
      );
    }

    if (errWithCode.code === 18 || errWithCode.code === 8000) {
      return NextResponse.json(
        { error: 'Database authentication failed. Check MONGODB_URI credentials.' },
        { status: 503 }
      );
    }
  }

  if (error instanceof Error) {
    if (error.message.includes('MONGODB_URI')) {
      return NextResponse.json(
        { error: 'Database is not configured. Set MONGODB_URI in .env.' },
        { status: 503 }
      );
    }

    if (
      error.name === 'MongooseServerSelectionError' ||
      error.name === 'MongoServerSelectionError' ||
      error.name === 'MongoNetworkError' ||
      error.name === 'MongoNetworkTimeoutError'
    ) {
      return NextResponse.json(
        { error: 'Database is unreachable right now. Check connection and IP access list.' },
        { status: 503 }
      );
    }
  }

  return NextResponse.json(
    { error: 'Something went wrong on the server. Please try again.' },
    { status: 500 }
  );
}

/**
 * Convenience wrapper to attach the global exception handler to any Next.js route handler.
 */
export function withErrorHandler<TArgs extends unknown[]>(
  context: string,
  handler: (...args: TArgs) => Promise<NextResponse>
) {
  return async (...args: TArgs): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error, context);
    }
  };
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-fA-F0-9]{24}$/.test(id);
}

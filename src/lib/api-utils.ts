import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { ZodError } from 'zod';

/**
 * Maps known validation, cast, and duplicate-key errors to safe HTTP responses
 * without exposing stack traces or internal database details.
 */
export function handleApiError(error: unknown, context = 'API'): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: 'Invalid request payload',
        fieldErrors: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: 'Malformed JSON payload' }, { status: 400 });
  }

  if (error instanceof mongoose.Error.CastError) {
    return NextResponse.json({ error: 'Invalid resource identifier' }, { status: 400 });
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  ) {
    return NextResponse.json(
      { error: 'A record with this slug already exists.' },
      { status: 409 }
    );
  }

  if (error instanceof Error && error.message.includes('MONGODB_URI')) {
    console.error(`[${context}] Database configuration missing:`, error.message);
    return NextResponse.json(
      { error: 'Database connection is not configured.' },
      { status: 500 }
    );
  }

  console.error(`[${context}] Unexpected error:`, error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}

export function isValidObjectId(id: string): boolean {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-fA-F0-9]{24}$/.test(id);
}

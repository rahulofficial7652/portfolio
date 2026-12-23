'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, LayoutDashboard, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Admin Error Boundary]', {
      name: error.name,
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    });
    toast.error('Admin Panel Error', {
      description: error.message || 'Could not load this admin view.',
    });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="max-w-lg w-full rounded-2xl border border-destructive/40 bg-card p-8 text-center shadow-lg space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h1 className="font-headline text-2xl font-bold">Admin Panel Error</h1>
          <p className="text-sm text-muted-foreground">
            {error.message || 'Could not load this admin view. Please verify your MongoDB connection and try again.'}
          </p>
          {error.digest ? (
            <p className="text-xs font-mono text-muted-foreground">Ref: {error.digest}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="mr-2 h-4 w-4" /> Retry
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin">
              <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

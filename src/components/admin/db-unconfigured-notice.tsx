import React from 'react';

export function DbUnconfiguredNotice({ resource }: { resource: string }) {
  return (
    <div className="mx-auto max-w-4xl rounded-lg border border-destructive/40 bg-destructive/5 p-6">
      <h1 className="font-headline text-2xl font-bold">Database Not Configured</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Configure <code>MONGODB_URI</code> in <code>.env.local</code> to {resource}.
      </p>
    </div>
  );
}

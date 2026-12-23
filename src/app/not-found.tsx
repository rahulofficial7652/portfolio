import Link from 'next/link';
import { ArrowLeft, BookOpen, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 text-foreground">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-8 text-center shadow-lg space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">404</p>
          <h1 className="font-headline text-3xl font-bold">Page Not Found</h1>
          <p className="text-sm text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or may have been moved.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/blog">
              <BookOpen className="mr-2 h-4 w-4" /> Browse Blog
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

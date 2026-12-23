export default function BlogLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-16 border-b border-border bg-background/95" />
      <div className="container mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-8 animate-pulse">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <div className="mx-auto h-6 w-48 rounded-full bg-muted" />
          <div className="mx-auto h-10 w-3/4 rounded bg-muted" />
          <div className="mx-auto h-5 w-2/3 rounded bg-muted" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-72 rounded-xl border border-border bg-card p-6 space-y-4">
              <div className="h-5 w-24 rounded bg-muted" />
              <div className="h-6 w-4/5 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-5/6 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

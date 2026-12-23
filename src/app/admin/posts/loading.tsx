export default function AdminPostsLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded bg-muted" />
          <div className="h-4 w-80 rounded bg-muted" />
        </div>
        <div className="h-10 w-28 rounded-md bg-muted" />
      </div>
      <div className="h-10 w-full max-w-xl rounded-md bg-muted" />
      <div className="h-96 rounded-xl border border-border bg-card" />
    </div>
  );
}

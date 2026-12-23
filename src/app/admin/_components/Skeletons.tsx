const bar = 'animate-pulse rounded-lg bg-muted';

export function FormSkeleton() {
  return (
    <div className="grid gap-6" aria-busy="true" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="grid gap-2">
          <div className={`${bar} h-4 w-32`} />
          <div className={`${bar} h-10`} />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton() {
  return (
    <div className="grid gap-3" aria-busy="true" aria-label="Loading">
      <div className={`${bar} h-24`} />
      <div className={`${bar} h-10`} />
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${bar} h-32`} />
      ))}
    </div>
  );
}

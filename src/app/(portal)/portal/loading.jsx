// Shown instantly while a portal page loads on the server, so a click always
// gets immediate feedback instead of a frozen screen.
export default function Loading() {
  const bar = "animate-pulse rounded-lg bg-black/[0.06] dark:bg-white/[0.07]";
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className={`${bar} h-7 w-48`} />
        <div className={`${bar} h-4 w-80 max-w-full`} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${bar} h-24`} />
        ))}
      </div>
      <div className={`${bar} h-12`} />
      <div className="space-y-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${bar} h-14`} />
        ))}
      </div>
    </div>
  );
}

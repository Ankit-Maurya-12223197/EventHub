export default function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="
        animate-pulse overflow-hidden rounded-2xl
        border border-slate-200 bg-white
      "
    >
      <div className="h-44 bg-slate-200" />

      <div className="space-y-4 p-5">
        <div className="h-5 w-3/4 rounded bg-slate-200" />

        <div className="h-4 w-2/3 rounded bg-slate-100" />

        <div className="h-4 w-1/2 rounded bg-slate-100" />

        <div className="h-4 w-2/5 rounded bg-slate-100" />

        <div className="border-t border-slate-100 pt-4">
          <div className="h-7 w-24 rounded bg-slate-200" />
        </div>

        <div className="h-10 w-full rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}
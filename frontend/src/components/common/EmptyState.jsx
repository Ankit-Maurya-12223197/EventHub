import { CalendarX } from "lucide-react";

export default function EmptyState({
  title = "No results found",
  message = "Please try again later.",
  icon: Icon = CalendarX,
  children,
}) {
  return (
    <div
      className="
        flex flex-col items-center
        justify-center rounded-xl
        border border-dashed border-slate-300
        bg-white px-6 py-14 text-center
      "
    >
      <div className="rounded-full bg-slate-100 p-5">
        <Icon
          size={36}
          className="text-slate-400"
        />
      </div>

      <h3 className="mt-4 text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-sm text-slate-500">
        {message}
      </p>

      {children && (
        <div className="mt-5">
          {children}
        </div>
      )}
    </div>
  );
}
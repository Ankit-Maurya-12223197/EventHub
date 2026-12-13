import { LoaderCircle } from "lucide-react";

export default function Loader({
  message = "Loading...",
}) {
  return (
    <div
      role="status"
      className="
        flex min-h-48 flex-col
        items-center justify-center gap-3
      "
    >
      <LoaderCircle
        size={36}
        className="animate-spin text-primary-600"
        aria-hidden="true"
      />

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
}
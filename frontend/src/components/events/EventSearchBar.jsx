import { Search, X } from "lucide-react";

export default function EventSearchBar({
  value,
  onChange,
}) {
  return (
    <div className="relative flex-1">
      <Search
        size={21}
        aria-hidden="true"
        className="
          absolute left-4 top-1/2
          -translate-y-1/2 text-slate-400
        "
      />

      <input
        type="search"
        aria-label="Search events by name"
        placeholder="Search events by name..."
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="
          w-full rounded-xl border
          border-slate-200 bg-white
          py-3.5 pl-12 pr-12 text-sm
          outline-none
          focus:border-primary-500
          focus:ring-2 focus:ring-primary-100
          [&::-webkit-search-cancel-button]:hidden
        "
      />

      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="
            absolute right-4 top-1/2
            -translate-y-1/2 text-slate-400
            hover:text-slate-700
          "
        >
          <X size={19} />
        </button>
      )}
    </div>
  );
}
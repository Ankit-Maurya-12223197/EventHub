import { useId } from "react";

export default function Input({
  label,
  icon: Icon,
  error,
  className = "",
  id,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        )}

        <input
          {...props}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : undefined
          }
          className={`
            w-full rounded-lg border bg-white
            px-4 py-3 text-sm outline-none
            transition-colors
            placeholder:text-slate-400
            focus:border-primary-500
            focus:ring-2 focus:ring-primary-100
            ${Icon ? "pl-10" : ""}
            ${
              error
                ? "border-red-500"
                : "border-slate-300"
            }
            ${className}
          `}
        />
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
import { LoaderCircle } from "lucide-react";

const variants = {
  primary:
    "bg-primary-600 text-white hover:bg-primary-700",

  secondary:
    "bg-slate-100 text-slate-800 hover:bg-slate-200",

  outline:
    "border border-slate-300 text-slate-700 hover:bg-slate-100",

  danger:
    "bg-red-600 text-white hover:bg-red-700",
};

export default function Button({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`
        inline-flex items-center justify-center
        gap-2 rounded-lg px-5 py-2.5
        text-sm font-semibold
        transition-colors
        disabled:opacity-50
        ${variants[variant] || variants.primary}
        ${className}
      `}
    >
      {loading && (
        <LoaderCircle
          size={18}
          className="animate-spin"
          aria-hidden="true"
        />
      )}

      {children}
    </button>
  );
}
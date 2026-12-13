import { useState, useId } from "react";

import {
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";

export default function PasswordInput({
  label = "Password",
  error,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />

        <input
          {...props}
          id={inputId}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : undefined
          }
          className={`
            w-full rounded-lg border bg-white
            py-3 pl-10 pr-12 text-sm
            outline-none
            focus:border-primary-500
            focus:ring-2 focus:ring-primary-100
            ${
              error
                ? "border-red-500"
                : "border-slate-300"
            }
          `}
        />

        <button
          type="button"
          aria-label={
            visible ? "Hide password" : "Show password"
          }
          onClick={() => setVisible(!visible)}
          className="
            absolute right-3 top-1/2
            -translate-y-1/2 text-slate-400
            hover:text-slate-700
          "
        >
          {visible ? (
            <EyeOff size={19} />
          ) : (
            <Eye size={19} />
          )}
        </button>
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
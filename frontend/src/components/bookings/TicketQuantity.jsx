import { Minus, Plus } from "lucide-react";

export default function TicketQuantity({
  quantity,
  availableSeats,
  onChange,
  disabled = false,
}) {
  const buttonClass = `
    flex h-11 w-11 items-center
    justify-center rounded-xl border
    border-slate-200 bg-white
    text-slate-700 transition-colors
    hover:border-primary-500
    hover:text-primary-600
    disabled:cursor-not-allowed
    disabled:opacity-40
  `;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h3 className="font-semibold text-slate-900">
          Number of tickets
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          Select up to {availableSeats} tickets
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Decrease ticket quantity"
          disabled={
            disabled || quantity <= 1
          }
          onClick={() =>
            onChange(quantity - 1)
          }
          className={buttonClass}
        >
          <Minus size={19} />
        </button>

        <output
          aria-label="Ticket quantity"
          aria-live="polite"
          className="
            min-w-8 text-center
            text-xl font-bold tabular-nums
          "
        >
          {quantity}
        </output>

        <button
          type="button"
          aria-label="Increase ticket quantity"
          disabled={
            disabled ||
            quantity >= availableSeats
          }
          onClick={() =>
            onChange(quantity + 1)
          }
          className={buttonClass}
        >
          <Plus size={19} />
        </button>
      </div>
    </div>
  );
}
export default function BookingFilters({
  value,
  onChange,
  bookings = [],
}) {
  const filters = [
    {
      label: "All Bookings",
      value: "ALL",
      count: bookings.length,
    },
    {
      label: "Confirmed",
      value: "CONFIRMED",
      count: bookings.filter(
        (booking) =>
          booking.status === "CONFIRMED"
      ).length,
    },
    {
      label: "Cancelled",
      value: "CANCELLED",
      count: bookings.filter(
        (booking) =>
          booking.status === "CANCELLED"
      ).length,
    },
  ];

  return (
    <div
      role="group"
      aria-label="Booking status filters"
      className="
        flex flex-wrap gap-2 rounded-xl
        border border-slate-200 bg-white p-2
      "
    >
      {filters.map((filter) => {
        const active = value === filter.value;

        return (
          <button
            key={filter.value}
            type="button"
            aria-pressed={active}
            onClick={() =>
              onChange(filter.value)
            }
            className={`
              flex items-center gap-2
              rounded-lg px-3 py-2.5
              text-sm font-medium
              transition-colors
              ${
                active
                  ? "bg-primary-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }
            `}
          >
            {filter.label}

            <span
              className={`
                rounded-full px-2 py-0.5 text-xs
                ${
                  active
                    ? "bg-white/20"
                    : "bg-slate-100"
                }
              `}
            >
              {filter.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
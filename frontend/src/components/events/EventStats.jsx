import {
  CalendarDays,
  Ticket,
  Layers,
} from "lucide-react";

import {
  getEventStats,
} from "../../utils/eventUtils";

export default function EventStats({ events, now, }) {
  const {
    totalEvents,
    availableSeats,
    totalCategories,
  } = getEventStats(events, now);

  const stats = [
    {
      label: "Upcoming Events",
      value: totalEvents,
      icon: CalendarDays,
      style: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Available Seats",
      value: availableSeats,
      icon: Ticket,
      style: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Categories",
      value: totalCategories,
      icon: Layers,
      style: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="
              flex items-center gap-4 rounded-xl
              border border-slate-200 bg-white p-5
              shadow-sm
            "
          >
            <div
              className={`
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl ${stat.style}
              `}
            >
              <Icon size={24} aria-hidden="true" />
            </div>

            <div>
              <p className="text-2xl font-bold text-slate-900">
                {stat.value.toLocaleString("en-IN")}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {stat.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

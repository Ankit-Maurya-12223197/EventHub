import {
  CalendarDays,
  Ticket,
  CircleAlert,
} from "lucide-react";

import {
  getAdminStats,
} from "../../utils/adminUtils";

export default function AdminStats({ events }) {
  const {
    totalEvents,
    availableSeats,
    soldOutEvents,
  } = getAdminStats(events);

  const stats = [
    {
      label: "Upcoming Events",
      value: totalEvents,
      icon: CalendarDays,
      color: "bg-primary-50 text-primary-600",
    },
    {
      label: "Available Seats",
      value: availableSeats,
      icon: Ticket,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Sold Out Events",
      value: soldOutEvents,
      icon: CircleAlert,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
            >
              <Icon size={24} />
            </div>

            <p className="mt-4 text-sm text-slate-500">
              {stat.label}
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {stat.value.toLocaleString("en-IN")}
            </p>
          </div>
        );
      })}
    </div>
  );
}
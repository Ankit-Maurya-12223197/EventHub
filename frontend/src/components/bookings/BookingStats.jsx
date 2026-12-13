import {
  Ticket,
  CheckCircle2,
  XCircle,
  IndianRupee,
} from "lucide-react";

import {
  getBookingStats,
} from "../../utils/bookingUtils";

import {
  formatCurrency,
} from "../../utils/formatters";

export default function BookingStats({
  bookings,
}) {
  const {
    totalBookings,
    confirmedBookings,
    cancelledBookings,
    totalAmount,
  } = getBookingStats(bookings);

  const stats = [
    {
      label: "Total Bookings",
      value: totalBookings,
      icon: Ticket,
      background: "bg-primary-50",
      foreground: "text-primary-600",
    },
    {
      label: "Confirmed",
      value: confirmedBookings,
      icon: CheckCircle2,
      background: "bg-emerald-50",
      foreground: "text-emerald-600",
    },
    {
      label: "Cancelled",
      value: cancelledBookings,
      icon: XCircle,
      background: "bg-red-50",
      foreground: "text-red-600",
    },
    {
      label: "Confirmed Booking Value",
      value: formatCurrency(totalAmount),
      icon: IndianRupee,
      background: "bg-blue-50",
      foreground: "text-blue-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="
              rounded-2xl border border-slate-200
              bg-white p-4 shadow-sm sm:p-5
            "
          >
            <div
              className={`
                flex h-11 w-11 items-center
                justify-center rounded-xl
                ${stat.background}
                ${stat.foreground}
              `}
            >
              <Icon size={22} />
            </div>

            <p className="mt-4 text-xs font-medium text-slate-500 sm:text-sm">
              {stat.label}
            </p>

            <p className="mt-1 break-words text-xl font-bold text-slate-900 sm:text-2xl">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
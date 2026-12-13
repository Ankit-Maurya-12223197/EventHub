import {
  CalendarDays,
  MapPin,
  Clock,
  Ticket,
  XCircle,
  CheckCircle2,
} from "lucide-react";

import Button from "../common/Button";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import {
  canCancelBooking,
} from "../../utils/bookingUtils";

import {
  getCategoryStyle,
} from "../../utils/eventCategories";

export default function BookingCard({
  booking,
  now,
  onCancel,
}) {
  const event = booking.eventId;

  const confirmed =
    booking.status === "CONFIRMED";

  const cancellationAllowed =
    canCancelBooking(booking, now);

  const categoryStyle = getCategoryStyle(
    event?.category || ""
  );

  const CategoryIcon = categoryStyle.icon;

  const StatusIcon = confirmed
    ? CheckCircle2
    : XCircle;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Booking header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">

        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div
            className={`
              flex h-14 w-14 shrink-0
              items-center justify-center
              rounded-xl
              ${categoryStyle.background}
              ${categoryStyle.foreground}
            `}
          >
            <CategoryIcon size={28} />
          </div>

          <div className="min-w-0">
            {event?.category && (
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-600">
                {event.category}
              </p>
            )}

            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
              {event?.name || "Event unavailable"}
            </h2>

            {event?.venue && (
              <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                <MapPin
                  size={15}
                  className="shrink-0"
                />
                {event.venue}
              </div>
            )}

            {event?.dateTime && (
              <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays
                  size={15}
                  className="shrink-0"
                />
                {formatDate(event.dateTime)}
              </div>
            )}
          </div>
        </div>

        {/* Booking status */}
        <span
          className={`
            inline-flex items-center gap-1.5
            rounded-full px-3 py-1.5
            text-xs font-semibold
            ${
              confirmed
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }
          `}
        >
          <StatusIcon size={14} />
          {booking.status}
        </span>
      </div>

      {/* Booking information */}
      <div className="space-y-5 p-5 sm:p-6">

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">
              Tickets
            </p>

            <p
              aria-label="Booked tickets"
              className="mt-1 text-lg font-bold"
            >
              {booking.tickets}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Price per ticket
            </p>

            <p
              aria-label="Booked ticket price"
              className="mt-1 text-lg font-bold"
            >
              {booking.ticketPrice === 0
                ? "Free"
                : formatCurrency(booking.ticketPrice)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Total amount
            </p>

            <p
              aria-label="Booking total"
              className="mt-1 text-lg font-bold text-primary-600"
            >
              {booking.totalPrice === 0
                ? "Free"
                : formatCurrency(booking.totalPrice)}
            </p>
          </div>
        </div>

        {/* Booking reference */}
        <div className="space-y-3 rounded-xl bg-slate-50 p-4">

          <div className="flex flex-wrap items-start justify-between gap-2 text-sm">
            <span className="flex items-center gap-2 text-slate-500">
              <Ticket size={15} />
              Booking ID
            </span>

            <span className="break-all font-mono text-xs font-medium text-slate-700">
              {booking._id}
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="flex items-center gap-2 text-slate-500">
              <Clock size={15} />
              Booked on
            </span>

            <span className="font-medium text-slate-700">
              {formatDate(booking.bookingTime)}
            </span>
          </div>

          {booking.cancelledAt && (
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-slate-500">
                Cancelled on
              </span>

              <span className="font-medium text-slate-700">
                {formatDate(booking.cancelledAt)}
              </span>
            </div>
          )}
        </div>

        {/* Cancellation actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          {cancellationAllowed ? (
            <>
              <p className="text-xs text-slate-500">
                Cancellation is available before the event starts.
              </p>

              <Button
                variant="danger"
                disabled={!onCancel}
                onClick={() =>
                  onCancel?.(booking)
                }
              >
                <XCircle size={17} />
                Cancel Booking
              </Button>
            </>
          ) : (
            <p className="text-sm font-medium text-slate-500">
              {confirmed
                ? "Cancellation closed"
                : "This booking has been cancelled"}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
import {
  CalendarDays,
  MapPin,
  Ticket,
  ArrowRight,
} from "lucide-react";

import Button from "../common/Button";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import {
  getEventStatus,
  canBookEvent,
} from "../../utils/eventUtils";

import {
  getCategoryStyle,
} from "../../utils/eventCategories";

export default function EventCard({
  event,
  onBook,
  now = Date.now(),
}) {
  const style = getCategoryStyle(event.category);

  const CategoryIcon = style.icon;

  const status = getEventStatus(event, now);

  const bookingAllowed = canBookEvent(event, now);

  const availability = {
    AVAILABLE: {
      text: `${event.availableSeats} seats available`,
      color: "text-emerald-600",
      dot: "bg-emerald-500",
    },

    LIMITED: {
      text: `Only ${event.availableSeats} seats left!`,
      color: "text-amber-600",
      dot: "bg-amber-500",
    },

    SOLD_OUT: {
      text: "No seats available",
      color: "text-red-600",
      dot: "bg-red-500",
    },

    STARTED: {
      text: "Booking closed",
      color: "text-slate-500",
      dot: "bg-slate-400",
    },
  };

  const currentAvailability = availability[status];

  const buttonLabel =
    status === "STARTED"
      ? "Event Started"
      : status === "SOLD_OUT"
        ? "Sold Out"
        : "Book Tickets";

  return (
    <article
      className="
        group flex h-full flex-col overflow-hidden
        rounded-2xl border border-slate-200 bg-white
        shadow-sm transition-all duration-300
        hover:-translate-y-1 hover:shadow-lg
      "
    >
      {/* Category banner */}
      <div
        className={`
          relative flex h-44 items-center
          justify-center overflow-hidden
          ${style.background}
        `}
      >
        <div
          className="
            absolute -right-10 -top-10 h-40 w-40
            rounded-full bg-white/30
          "
        />

        <div
          className="
            absolute -bottom-12 -left-10 h-40 w-40
            rounded-full bg-white/20
          "
        />

        <span
          className={`
            absolute left-4 top-4 rounded-full
            px-3 py-1 text-xs font-semibold
            ${style.badge}
          `}
        >
          {event.category}
        </span>

        <span
          className="
            absolute right-4 top-4 rounded-md
            bg-white/80 px-2 py-1
            text-xs font-medium text-slate-600
          "
        >
          {event.eventCode}
        </span>

        <CategoryIcon
          size={64}
          strokeWidth={1.5}
          aria-hidden="true"
          className={`
            transition-transform duration-300
            group-hover:scale-110
            ${style.foreground}
          `}
        />
      </div>

      {/* Event information */}
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-bold text-slate-900">
          {event.name}
        </h2>

        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays
              size={17}
              className="shrink-0"
              aria-hidden="true"
            />

            <time dateTime={event.dateTime}>
              {formatDate(event.dateTime)}
            </time>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <MapPin
              size={17}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>{event.venue}</span>
          </div>

          <div
            className={`
              flex items-center gap-2
              text-sm font-medium
              ${currentAvailability.color}
            `}
          >
            <span
              className={`
                h-2 w-2 rounded-full
                ${currentAvailability.dot}
              `}
            />

            {currentAvailability.text}
          </div>
        </div>

        {/* Price and booking */}
        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div>
              <p className="text-xs text-slate-500">
                Price per ticket
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {event.ticketPrice === 0
                  ? "Free"
                  : formatCurrency(event.ticketPrice)}
              </p>
            </div>

            <Ticket
              size={24}
              className="text-slate-300"
              aria-hidden="true"
            />
          </div>

          <Button
            disabled={!bookingAllowed || !onBook}
            onClick={() => onBook?.(event)}
            className="mt-4 w-full"
          >
            {buttonLabel}

            {bookingAllowed && (
              <ArrowRight
                size={16}
                aria-hidden="true"
              />
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
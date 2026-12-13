import {
  useState,
  useRef,
} from "react";

import {
  CalendarDays,
  MapPin,
  Ticket,
  ShieldCheck,
} from "lucide-react";

import Modal from "../common/Modal";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";
import TicketQuantity from "./TicketQuantity";

import { bookingApi } from "../../api/bookingApi";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

import {
  calculateTotalPrice,
  validateTicketQuantity,
} from "../../utils/bookingUtils";

export default function BookingModal({
  event,
  now,
  onClose,
  onSuccess,
  onAvailabilityChange,
}) {
  const [quantity, setQuantity] = useState(1);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState(null);

  const [availabilityInvalid, setAvailabilityInvalid] =
    useState(false);

  const submittingRef = useRef(false);

  const eventStarted =
    new Date(event.dateTime).getTime() <= now;

  const soldOut =
    event.availableSeats <= 0;

  const quantityError =
    validateTicketQuantity(
      quantity,
      event.availableSeats
    );

  let totalPrice = null;

  try {
    totalPrice = calculateTotalPrice(
      event.ticketPrice,
      quantity
    );
  } catch {
    // Invalid or excessively large price.
  }

  const bookingDisabled =
    submitting ||
    eventStarted ||
    soldOut ||
    availabilityInvalid ||
    Boolean(quantityError) ||
    totalPrice === null;

  function handleQuantityChange(value) {
    setQuantity(value);
    setError(null);
  }

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();

    // Synchronous guard against duplicate requests.
    if (
      submittingRef.current ||
      bookingDisabled
    ) {
      return;
    }

    // Recheck the event time immediately before booking.
    if (
      new Date(event.dateTime).getTime()
      <= Date.now()
    ) {
      setError("This event has already started");
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);

    let booking;

    try {
      const response =
        await bookingApi.bookTickets(
          event._id,
          quantity
        );

      if (
        !response?.booking ||
        response.booking.status !== "CONFIRMED"
      ) {
        throw new Error(
          "Booking response could not be verified. Check My Bookings before retrying."
        );
      }

      booking = response.booking;
    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to book tickets"
      );

      if (
        requestError.status === 409 ||
        requestError.status === 404
      ) {
        setAvailabilityInvalid(true);

        onAvailabilityChange?.();
      } else if (
        !requestError.status ||
        requestError.status >= 500
      ) {
        // The request outcome may be uncertain.
        setAvailabilityInvalid(true);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }

    if (booking) {
      onSuccess(booking);
    }
  }

  return (
    <Modal
      title="Book Tickets"
      onClose={onClose}
      closeDisabled={submitting}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Event details */}
        <div className="rounded-xl bg-primary-50 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary-700">
              {event.category}
            </span>

            <span className="text-xs text-slate-500">
              {event.eventCode}
            </span>
          </div>

          <h3 className="mt-2 text-lg font-bold text-slate-900">
            {event.name}
          </h3>

          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin size={16} />
              {event.venue}
            </div>

            <div className="flex items-center gap-2">
              <CalendarDays size={16} />
              {formatDate(event.dateTime)}
            </div>

            <div className="flex items-center gap-2">
              <Ticket size={16} />

              <span
                className={
                  soldOut
                    ? "font-medium text-red-600"
                    : "font-medium text-emerald-700"
                }
              >
                {soldOut
                  ? "Sold Out"
                  : `${event.availableSeats} seats available`}
              </span>
            </div>
          </div>
        </div>

        {/* Ticket quantity */}
        <TicketQuantity
          quantity={quantity}
          availableSeats={event.availableSeats}
          onChange={handleQuantityChange}
          disabled={
            submitting ||
            eventStarted ||
            soldOut ||
            availabilityInvalid
          }
        />

        {/* Price breakdown */}
        <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-slate-500">
              Price per ticket
            </span>

            <span className="font-medium">
              {event.ticketPrice === 0
                ? "Free"
                : formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">
              Quantity
            </span>

            <span className="font-medium">
              × {quantity}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
            <span className="font-semibold">
              Total amount
            </span>

            <output
              aria-label="Total price"
              aria-live="polite"
              className="text-xl font-bold text-primary-600 sm:text-2xl"
            >
              {totalPrice === null
                ? "Unavailable"
                : totalPrice === 0
                  ? "Free"
                  : formatCurrency(totalPrice)}
            </output>
          </div>
        </div>

        {/* Error states */}
        {error && (
          <ErrorMessage message={error} />
        )}

        {!error && eventStarted && (
          <ErrorMessage
            message="This event has already started"
          />
        )}

        {!error && !eventStarted && quantityError && (
          <ErrorMessage
            message={quantityError}
          />
        )}

        {!error && totalPrice === null && (
          <ErrorMessage
            message="Unable to calculate the total price"
          />
        )}

        {availabilityInvalid && (
          <p className="text-sm text-slate-600">
            Please check My Bookings if the request
            outcome is uncertain. Close this window
            and reopen the event to check its latest
            availability before trying again.
          </p>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            type="submit"
            loading={submitting}
            disabled={bookingDisabled}
            className="w-full justify-center py-3"
          >
            <Ticket size={18} />

            {submitting
              ? "Booking..."
              : "Confirm Booking"}
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="w-full justify-center"
          >
            Cancel
          </Button>
        </div>

        <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
          <ShieldCheck
            size={16}
            className="shrink-0 text-emerald-600"
          />

          Booking is subject to current seat
          availability.
        </p>
      </form>
    </Modal>
  );
}
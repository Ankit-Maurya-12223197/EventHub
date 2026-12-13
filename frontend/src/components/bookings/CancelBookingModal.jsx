import {
  useState,
  useRef,
} from "react";

import {
  AlertTriangle,
  XCircle,
} from "lucide-react";

import Modal from "../common/Modal";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";

import { bookingApi } from "../../api/bookingApi";

import {
  canCancelBooking,
} from "../../utils/bookingUtils";

export default function CancelBookingModal({
  booking,
  now,
  onClose,
  onSuccess,
  onRefresh,
}) {
  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState(null);

  const [blocked, setBlocked] =
    useState(false);

  const submittingRef = useRef(false);

  const cancellationAllowed =
    canCancelBooking(booking, now);

  async function handleCancelBooking() {
    if (
      submittingRef.current ||
      blocked ||
      !cancellationAllowed
    ) {
      return;
    }

    // Revalidate immediately before sending request.
    if (!canCancelBooking(booking, Date.now())) {
      setError(
        "Cancellation is no longer available"
      );

      setBlocked(true);
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);

    let cancelledBooking;

    try {
      const response =
        await bookingApi.cancelBooking(
          booking._id
        );

      if (
        response?.booking?.status !== "CANCELLED" ||
        response.booking._id !== booking._id
      ) {
        throw new Error(
          "Cancellation could not be verified. Please refresh your bookings."
        );
      }

      cancelledBooking = response.booking;
    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to cancel booking"
      );

      if (
        requestError.status === 409 ||
        requestError.status === 404 ||
        requestError.status === 403 ||
        !requestError.status ||
        requestError.status >= 500
      ) {
        setBlocked(true);
        onRefresh?.();
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }

    if (cancelledBooking) {
      onSuccess(cancelledBooking);
    }
  }

  return (
    <Modal
      title="Cancel Booking"
      onClose={onClose}
      closeDisabled={submitting}
    >
      <div className="space-y-5">

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <AlertTriangle
            size={32}
            className="text-red-600"
          />
        </div>

        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Are you sure?
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            You are about to cancel your booking for{" "}
            <strong>
              {booking.eventId?.name || "this event"}
            </strong>.
          </p>
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-500">
              Booking ID
            </span>

            <span className="break-all font-mono text-xs font-medium">
              {booking._id}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Tickets to cancel
            </span>

            <span className="font-semibold">
              {booking.tickets}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your booking will be cancelled and the
          reserved seats will become available
          again. This action cannot be undone.
        </div>

        {error && (
          <ErrorMessage message={error} />
        )}

        {!error && !cancellationAllowed && (
          <ErrorMessage
            message="Cancellation is no longer available"
          />
        )}

        {blocked && (
          <p className="text-sm text-slate-500">
            Close this window and check your latest
            booking status before trying again.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row">

          <Button
            variant="outline"
            disabled={submitting}
            onClick={onClose}
            className="flex-1 justify-center"
          >
            Keep Booking
          </Button>

          <Button
            variant="danger"
            loading={submitting}
            disabled={
              submitting ||
              blocked ||
              !cancellationAllowed
            }
            onClick={handleCancelBooking}
            className="flex-1 justify-center"
          >
            <XCircle size={17} />

            {submitting
              ? "Cancelling..."
              : "Confirm Cancellation"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
import {
  CheckCircle2,
  Ticket,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import Modal from "../common/Modal";
import Button from "../common/Button";

import {
  formatCurrency,
} from "../../utils/formatters";

export default function BookingSuccess({
  booking,
  eventName,
  onClose,
}) {
  return (
    <Modal
      title="Booking Confirmation"
      onClose={onClose}
    >
      <div className="space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2
              size={44}
              className="text-emerald-600"
            />
          </div>

          <h3 className="mt-5 text-2xl font-bold text-slate-900">
            Booking Confirmed!
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            You have successfully booked{" "}
            {booking.tickets}{" "}
            {booking.tickets === 1
              ? "ticket"
              : "tickets"}{" "}
            for {eventName}.
          </p>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <Ticket size={18} />
            Booking Details
          </div>

          <div className="flex items-start justify-between gap-4 text-sm">
            <span className="shrink-0 text-slate-500">
              Booking ID
            </span>

            <span className="break-all text-right font-mono text-xs font-medium">
              {booking._id}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Tickets
            </span>

            <span className="font-medium">
              {booking.tickets}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-slate-500">
              Status
            </span>

            <span className="font-semibold text-emerald-600">
              {booking.status}
            </span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="font-semibold">
              Total amount
            </span>

            <span className="text-xl font-bold text-primary-600">
              {booking.totalPrice === 0
                ? "Free"
                : formatCurrency(booking.totalPrice)}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <Link
            to="/my-bookings"
            onClick={onClose}
            className="
              flex w-full items-center
              justify-center gap-2
              rounded-xl bg-primary-600
              px-4 py-3 font-semibold
              text-white transition-colors
              hover:bg-primary-700
            "
          >
            View My Bookings
            <ArrowRight size={18} />
          </Link>

          <Button
            variant="outline"
            onClick={onClose}
            className="w-full justify-center"
          >
            Continue Exploring
          </Button>
        </div>
      </div>
    </Modal>
  );
}
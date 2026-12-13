import {
  AlertTriangle,
  Trash2,
} from "lucide-react";

import Modal from "../common/Modal";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";

import { eventApi } from "../../api/eventApi";

import {
  useAdminMutation,
} from "../../hooks/useAdminMutation";

export default function DeleteEventModal({
  event,
  onClose,
  onSuccess,
}) {
  const {
    submitting,
    error,
    blocked,
    execute,
  } = useAdminMutation();

  async function handleDelete() {
    await execute(
      () => eventApi.deleteEvent(event._id),
      onSuccess
    );
  }

  return (
    <Modal
      title="Delete Event"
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

        <h3 className="text-xl font-bold">
          Are you sure?
        </h3>

        <p className="text-sm leading-relaxed text-slate-600">
          You are about to permanently delete{" "}
          <strong>{event.name}</strong>.
          This action cannot be undone.
        </p>

        <div className="space-y-3 rounded-xl bg-slate-50 p-4">
          <div className="flex justify-between gap-2 text-sm">
            <span className="text-slate-500">
              Event code
            </span>

            <span className="font-semibold">
              {event.eventCode}
            </span>
          </div>

          <div className="flex justify-between gap-2 text-sm">
            <span className="text-slate-500">
              Available seats
            </span>

            <span className="font-semibold">
              {event.availableSeats}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Events with existing booking history
          cannot be deleted.
        </div>

        {error && <ErrorMessage message={error} />}

        {blocked && (
          <p className="text-sm text-slate-500">
            Refresh the event list to verify
            whether the event still exists.
          </p>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 justify-center"
          >
            Keep Event
          </Button>

          <Button
            variant="danger"
            loading={submitting}
            disabled={blocked}
            onClick={handleDelete}
            className="flex-1 justify-center"
          >
            <Trash2 size={17} />

            {submitting
              ? "Deleting..."
              : "Confirm Delete"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
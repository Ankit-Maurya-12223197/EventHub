import { useState } from "react";
import { Plus, Ticket } from "lucide-react";

import Modal from "../common/Modal";
import Button from "../common/Button";
import Input from "../common/Input";
import ErrorMessage from "../common/ErrorMessage";

import { eventApi } from "../../api/eventApi";

import {
  validateSeats,
} from "../../utils/adminUtils";

import {
  useAdminMutation,
} from "../../hooks/useAdminMutation";

export default function AddSeatsModal({
  event,
  onClose,
  onSuccess,
}) {
  const [seats, setSeats] = useState("");
  const [validationError, setValidationError] =
    useState(null);

  const {
    submitting,
    error,
    blocked,
    execute,
  } = useAdminMutation();

  const valid = validateSeats(seats) === null;

  const newAvailability =
    event.availableSeats + (valid ? Number(seats) : 0);

  async function handleSubmit(e) {
    e.preventDefault();

    const message = validateSeats(seats);

    setValidationError(message);

    if (message) return;

    if (!Number.isSafeInteger(newAvailability)) {
      setValidationError(
        "Seat count exceeds the allowed limit"
      );

      return;
    }

    await execute(
      () => eventApi.addSeats(
        event._id,
        Number(seats)
      ),
      onSuccess
    );
  }

  return (
    <Modal
      title="Add Available Seats"
      onClose={onClose}
      closeDisabled={submitting}
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
            <Ticket size={26} />
          </div>

          <div>
            <h3 className="font-bold">
              {event.name}
            </h3>

            <p className="text-sm text-slate-500">
              {event.eventCode}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Current availability
            </p>

            <p className="mt-2 text-2xl font-bold">
              {event.availableSeats}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-xs text-emerald-700">
              Estimated availability
            </p>

            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {newAvailability}
            </p>
          </div>
        </div>

        <Input
          label="Additional seats"
          type="number"
          min="1"
          step="1"
          placeholder="Enter number of seats"
          value={seats}
          disabled={submitting}
          error={validationError}
          onChange={(e) => {
            setSeats(e.target.value);
            setValidationError(null);
          }}
        />

        <p className="text-xs text-slate-500">
          Actual availability may differ if customers
          book tickets while this window is open.
        </p>

        {error && <ErrorMessage message={error} />}

        {blocked && (
          <p className="text-sm text-slate-500">
            Refresh events to verify the seat count
            before retrying.
          </p>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 justify-center"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            loading={submitting}
            disabled={blocked}
            className="flex-1 justify-center"
          >
            <Plus size={17} />
            {submitting ? "Adding..." : "Add Seats"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
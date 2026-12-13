import { useState } from "react";

import { Save, Plus } from "lucide-react";

import Modal from "../common/Modal";
import Input from "../common/Input";
import Button from "../common/Button";
import ErrorMessage from "../common/ErrorMessage";

import { eventApi } from "../../api/eventApi";

import {
  createEventForm,
  validateEventForm,
  buildEventPayload,
} from "../../utils/adminUtils";

import {
  useAdminMutation,
} from "../../hooks/useAdminMutation";

export default function EventFormModal({
  event = null,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(event);

  const [form, setForm] = useState(
    () => createEventForm(event)
  );

  const [errors, setErrors] = useState({});

  const {
    submitting,
    error,
    blocked,
    execute,
  } = useAdminMutation();

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validateEventForm(
      form,
      isEditing,
      Date.now()
    );

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length) {
      return;
    }

    const payload = buildEventPayload(
      form,
      isEditing
    );

    // Only send fields that actually changed.
    if (isEditing) {
      const originalForm = createEventForm(event);

      Object.keys(payload).forEach((key) => {
        if (form[key] === originalForm[key]) {
          delete payload[key];
        }
      });

      if (Object.keys(payload).length === 0) {
        setErrors({
          form: "No changes have been made",
        });

        return;
      }
    }

    await execute(
      () =>
        isEditing
          ? eventApi.updateEvent(event._id, payload)
          : eventApi.createEvent(payload),
      onSuccess
    );
  }

  return (
    <Modal
      title={isEditing ? "Edit Event" : "Create Event"}
      onClose={onClose}
      closeDisabled={submitting}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">

          <Input
            label="Event code"
            name="eventCode"
            placeholder="EVT101"
            value={form.eventCode}
            onChange={handleChange}
            error={errors.eventCode}
            disabled={submitting}
          />

          <Input
            label="Category"
            name="category"
            placeholder="Technology"
            value={form.category}
            onChange={handleChange}
            error={errors.category}
            disabled={submitting}
          />

          <Input
            label="Event name"
            name="name"
            placeholder="Tech Innovation Summit"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            disabled={submitting}
          />

          <Input
            label="Venue"
            name="venue"
            placeholder="New Delhi"
            value={form.venue}
            onChange={handleChange}
            error={errors.venue}
            disabled={submitting}
          />

          <Input
            label="Event date and time"
            name="dateTime"
            type="datetime-local"
            value={form.dateTime}
            onChange={handleChange}
            error={errors.dateTime}
            disabled={submitting}
          />

          <Input
            label="Ticket price (₹)"
            name="ticketPrice"
            type="number"
            min="0"
            step="0.01"
            value={form.ticketPrice}
            onChange={handleChange}
            error={errors.ticketPrice}
            disabled={submitting}
          />

          {!isEditing && (
            <Input
              label="Available seats"
              name="availableSeats"
              type="number"
              min="0"
              step="1"
              value={form.availableSeats}
              onChange={handleChange}
              error={errors.availableSeats}
              disabled={submitting}
            />
          )}
        </div>

        <p className="text-xs text-slate-500">
          Enter the event time in your device's local
          timezone. It will be converted to UTC
          before saving.
        </p>

        {isEditing && (
          <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
            Use the Add Seats action to increase
            ticket availability. Events with confirmed
            bookings may have restrictions on date
            and venue changes.
          </div>
        )}

        {(error || errors.form) && (
          <ErrorMessage
            message={error || errors.form}
          />
        )}

        {blocked && (
          <p className="text-sm text-slate-500">
            Close this window and refresh the event
            list before attempting another operation.
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row">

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
            {isEditing ? (
              <Save size={17} />
            ) : (
              <Plus size={17} />
            )}

            {submitting
              ? "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
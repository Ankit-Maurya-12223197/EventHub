export const EMPTY_EVENT_FORM = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  availableSeats: "",
};

export function toDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "";
  }

  const localDate = new Date(
    date.getTime() -
      date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

export function createEventForm(event) {
  if (!event) {
    return { ...EMPTY_EVENT_FORM };
  }

  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: toDateTimeLocal(event.dateTime),
    ticketPrice: String(event.ticketPrice),
    availableSeats: String(event.availableSeats),
  };
}

export function validateEventForm(
  form,
  isEditing,
  now
) {
  const errors = {};

  const textFields = [
    ["eventCode", "Event code", 30],
    ["name", "Event name", 150],
    ["venue", "Venue", 200],
    ["category", "Category", 100],
  ];

  textFields.forEach(([field, label, max]) => {
    const value = form[field]?.trim() || "";

    if (!value) {
      errors[field] = `${label} is required`;
    } else if (value.length > max) {
      errors[field] =
        `${label} must not exceed ${max} characters`;
    }
  });

  const eventTime = new Date(
    form.dateTime
  ).getTime();

  if (!form.dateTime) {
    errors.dateTime = "Event date is required";
  } else if (
    !Number.isFinite(eventTime) ||
    eventTime <= now
  ) {
    errors.dateTime =
      "Event date must be in the future";
  }

  const price = Number(form.ticketPrice);

  if (
    String(form.ticketPrice).trim() === "" ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 1000000
  ) {
    errors.ticketPrice =
      "Enter a price between 0 and 1000000";
  } else if (
    Math.round(price * 100) / 100 !== price
  ) {
    errors.ticketPrice =
      "Price must have at most two decimal places";
  }

  if (!isEditing) {
    const seats = Number(form.availableSeats);

    if (
      String(form.availableSeats).trim() === "" ||
      !Number.isSafeInteger(seats) ||
      seats < 0
    ) {
      errors.availableSeats =
        "Available seats must be a non-negative integer";
    }
  }

  return errors;
}

export function buildEventPayload(
  form,
  isEditing = false
) {
  const payload = {
    eventCode: form.eventCode.trim().toUpperCase(),
    name: form.name.trim(),
    venue: form.venue.trim(),
    category: form.category.trim(),
    dateTime: new Date(form.dateTime).toISOString(),
    ticketPrice: Number(form.ticketPrice),
  };

  if (!isEditing) {
    payload.availableSeats = Number(
      form.availableSeats
    );
  }

  return payload;
}

export function validateSeats(value) {
  const seats = Number(value);

  if (
    String(value).trim() === "" ||
    !Number.isSafeInteger(seats) ||
    seats <= 0
  ) {
    return "Seats must be a positive integer";
  }

  return null;
}

export function getAdminStats(events) {
  return {
    totalEvents: events.length,

    availableSeats: events.reduce(
      (total, event) =>
        total + event.availableSeats,
      0
    ),

    soldOutEvents: events.filter(
      (event) => event.availableSeats === 0
    ).length,
  };
}
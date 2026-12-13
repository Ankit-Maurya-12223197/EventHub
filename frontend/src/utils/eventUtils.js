export function getEventStatus(event, now = Date.now()) {
  if (new Date(event.dateTime).getTime() <= now) {
    return "STARTED";
  }

  if (event.availableSeats <= 0) {
    return "SOLD_OUT";
  }

  if (event.availableSeats <= 20) {
    return "LIMITED";
  }

  return "AVAILABLE";
}

export function canBookEvent(event, now = Date.now()) {
  const status = getEventStatus(event, now);

  return (
    status === "AVAILABLE" ||
    status === "LIMITED"
  );
}

export function getEventStats(events) {
  const upcomingEvents = events.filter(
    (event) =>
      new Date(event.dateTime).getTime() > Date.now()
  );

  const availableSeats = upcomingEvents.reduce(
    (total, event) => total + event.availableSeats,
    0
  );

  const categories = new Set(
    upcomingEvents.map((event) =>
      event.category.trim().toLowerCase()
    )
  );

  return {
    totalEvents: upcomingEvents.length,
    availableSeats,
    totalCategories: categories.size,
  };
}
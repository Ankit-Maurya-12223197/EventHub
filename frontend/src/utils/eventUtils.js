export function getEventStatus(event, now) {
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

export function canBookEvent(event, now) {
  const status = getEventStatus(event, now);

  return (
    status === "AVAILABLE" ||
    status === "LIMITED"
  );
}

export function getEventStats(events, now) {
  const upcomingEvents = events.filter(
    (event) =>
      new Date(event.dateTime).getTime() > now
  );

  const availableSeats = upcomingEvents.reduce(
    (total, event) =>
      total + event.availableSeats,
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
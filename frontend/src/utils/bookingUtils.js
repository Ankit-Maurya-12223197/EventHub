export function calculateTotalPrice(
  ticketPrice,
  tickets
) {
  if (
    !Number.isFinite(ticketPrice) ||
    ticketPrice < 0
  ) {
    throw new Error("Invalid ticket price");
  }

  if (
    !Number.isSafeInteger(tickets) ||
    tickets <= 0
  ) {
    throw new Error("Invalid ticket quantity");
  }

  const priceInPaise = Math.round(
    ticketPrice * 100
  );

  const totalInPaise =
    priceInPaise * tickets;

  if (!Number.isSafeInteger(totalInPaise)) {
    throw new Error(
      "Total price exceeds the allowed limit"
    );
  }

  return totalInPaise / 100;
}

export function validateTicketQuantity(
  tickets,
  availableSeats
) {
  if (
    !Number.isSafeInteger(tickets) ||
    tickets <= 0
  ) {
    return "Ticket quantity must be a positive integer";
  }

  if (availableSeats <= 0) {
    return "This event is sold out";
  }

  if (tickets > availableSeats) {
    return `Only ${availableSeats} seats are available`;
  }

  return null;
}

// Check whether a booking can be cancelled
export function canCancelBooking(booking, now) {
  if (booking.status !== "CONFIRMED") {
    return false;
  }

  if (!booking.eventId?.dateTime) {
    return false;
  }

  const eventTime = new Date(
    booking.eventId.dateTime
  ).getTime();

  return (
    Number.isFinite(eventTime) &&
    eventTime > now
  );
}

// Calculate booking dashboard statistics
export function getBookingStats(bookings) {
  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  );

  const cancelledBookings = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  );

  const totalInPaise = confirmedBookings.reduce(
    (total, booking) =>
      total + Math.round(booking.totalPrice * 100),
    0
  );

  return {
    totalBookings: bookings.length,
    confirmedBookings: confirmedBookings.length,
    cancelledBookings: cancelledBookings.length,
    totalAmount: totalInPaise / 100,
  };
}

// Filter bookings by status
export function filterBookings(
  bookings,
  status = "ALL"
) {
  if (status === "ALL") {
    return bookings;
  }

  return bookings.filter(
    (booking) => booking.status === status
  );
}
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

export function canCancelBooking() {
  return false;
}

export function getBookingStats() {
  return {};
}

export function filterBookings() {
  return [];
}
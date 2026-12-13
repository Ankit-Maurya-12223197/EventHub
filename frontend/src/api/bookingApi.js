import { apiRequest } from "./apiClient";

export const bookingApi = {
  bookTickets(eventId, tickets) {
    return apiRequest(
      `/events/${eventId}/book`,
      {
        method: "POST",
        body: { tickets },
      }
    );
  },

  getMyBookings(signal) {
    return apiRequest("/bookings/me", {
      signal,
    });
  },

  cancelBooking(bookingId) {
    return apiRequest(
      `/bookings/${bookingId}/cancel`,
      {
        method: "POST",
      }
    );
  },
};
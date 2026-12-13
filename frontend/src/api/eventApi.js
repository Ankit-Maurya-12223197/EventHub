import { apiRequest } from "./apiClient";

export const eventApi = {
  getUpcomingEvents(signal) {
    return apiRequest("/events", {
      signal,
    });
  },

  searchEvents(filters = {}, signal) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== ""
        ) {
          params.set(key, String(value));
        }
      }
    );

    const query = params.toString();

    return apiRequest(
      `/events/search${query ? `?${query}` : ""}`,
      { signal }
    );
  },

  createEvent(data) {
    return apiRequest("/events", {
      method: "POST",
      body: data,
    });
  },

  updateEvent(eventId, data) {
    return apiRequest(`/events/${eventId}`, {
      method: "PUT",
      body: data,
    });
  },

  deleteEvent(eventId) {
    return apiRequest(`/events/${eventId}`, {
      method: "DELETE",
    });
  },

  addSeats(eventId, seats) {
    return apiRequest(
      `/events/${eventId}/add-seats`,
      {
        method: "POST",
        body: { seats },
      }
    );
  },
};
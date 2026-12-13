import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { eventApi } from "../api/eventApi";

export function useEvents() {
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const [requestVersion, setRequestVersion] =
    useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);

    setRequestVersion(
      (previous) => previous + 1
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    async function fetchEvents() {
      try {
        const response =
          await eventApi.getUpcomingEvents(
            controller.signal
          );

        if (!active) {
          return;
        }

        if (!Array.isArray(response?.events)) {
          throw new Error(
            "Invalid events response from server"
          );
        }

        setEvents(response.events);
        setError(null);
      } catch (error) {
        if (
          !active ||
          error.name === "AbortError"
        ) {
          return;
        }

        setError(
          error.message || "Unable to load events"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchEvents();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestVersion]);

  return {
    events,
    loading,
    error,
    refresh,
  };
}

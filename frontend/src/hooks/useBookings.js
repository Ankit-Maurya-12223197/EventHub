import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { bookingApi } from "../api/bookingApi";

export function useBookings() {
  const [requestVersion, setRequestVersion] =
    useState(0);

  const [result, setResult] = useState({
    version: -1,
    bookings: [],
    error: null,
  });

  const refresh = useCallback(() => {
    setRequestVersion(
      (previous) => previous + 1
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    let active = true;

    async function fetchBookings() {
      try {
        const response =
          await bookingApi.getMyBookings(
            controller.signal
          );

        if (!active) {
          return;
        }

        if (!Array.isArray(response?.bookings)) {
          throw new Error(
            "Invalid bookings response from server"
          );
        }

        setResult({
          version: requestVersion,
          bookings: response.bookings,
          error: null,
        });
      } catch (error) {
        if (
          !active ||
          error.name === "AbortError"
        ) {
          return;
        }

        setResult((previous) => ({
          version: requestVersion,
          bookings: previous.bookings,
          error:
            error.message ||
            "Unable to load bookings",
        }));
      }
    }

    fetchBookings();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestVersion]);

  const loading =
    result.version !== requestVersion;

  return {
    bookings: result.bookings,
    loading,
    error: loading ? null : result.error,
    refresh,
  };
}

import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { eventApi } from "../api/eventApi";

import {
  PAGE_SIZE,
  validateFilters,
} from "../utils/searchUtils";

export function useEventSearch(filters) {
  const queryKey = JSON.stringify(filters);

  const [requestVersion, setRequestVersion] =
    useState(0);

  const requestKey =
    `${queryKey}:${requestVersion}`;

  const [result, setResult] = useState({
    key: null,
    events: [],
    pagination: {
      page: 1,
      limit: PAGE_SIZE,
      totalEvents: 0,
      totalPages: 0,
    },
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

    async function searchEvents() {
      try {
        const query = JSON.parse(queryKey);

        const validationErrors =
          validateFilters(query);

        if (
          Object.keys(validationErrors).length > 0
        ) {
          throw new Error(
            Object.values(validationErrors)[0]
          );
        }

        const response =
          await eventApi.searchEvents(
            query,
            controller.signal
          );

        if (!active) {
          return;
        }

        if (
          !Array.isArray(response?.events) ||
          !response?.pagination
        ) {
          throw new Error(
            "Invalid search response from server"
          );
        }

        setResult({
          key: requestKey,
          events: response.events,
          pagination: response.pagination,
          error: null,
        });
      } catch (error) {
        if (
          !active ||
          error.name === "AbortError"
        ) {
          return;
        }

        setResult({
          key: requestKey,
          events: [],
          pagination: {
            page: 1,
            limit: PAGE_SIZE,
            totalEvents: 0,
            totalPages: 0,
          },
          error:
            error.message ||
            "Unable to search events",
        });
      }
    }

    searchEvents();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queryKey, requestKey]);

  const loading = result.key !== requestKey;

  return {
    events: loading ? [] : result.events,
    pagination: result.pagination,
    loading,
    error: loading ? null : result.error,
    refresh,
  };
}
import { useState, useRef } from "react";

export function useAdminMutation() {
  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState(null);

  const [blocked, setBlocked] =
    useState(false);

  const submittingRef = useRef(false);

  async function execute(action, onSuccess) {
    if (submittingRef.current || blocked) {
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);

    let response;

    try {
      response = await action();

      if (response?.success !== true) {
        throw new Error(
          "Unable to verify the operation. Refresh events before trying again."
        );
      }
    } catch (requestError) {
      setError(
        requestError.message ||
        "Unable to complete the operation"
      );

      // The operation may have succeeded even
      // if the server response was lost.
      if (
        !requestError.status ||
        requestError.status >= 500
      ) {
        setBlocked(true);
      }

      return;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }

    onSuccess?.(response);
  }

  return {
    submitting,
    error,
    blocked,
    execute,
  };
}

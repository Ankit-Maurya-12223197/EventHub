import {
  useEffect,
  useState,
} from "react";

import {
  CalendarDays,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import toast from "react-hot-toast";

import { useEvents } from "../hooks/useEvents";

import EventGrid from "../components/events/EventGrid";
import EventStats from "../components/events/EventStats";

import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";

export default function EventsPage() {
  const {
    events,
    loading,
    error,
    refresh,
  } = useEvents();

  const [now, setNow] = useState(Date.now);

  // Update event availability as time passes.
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const upcomingEvents = events.filter(
    (event) =>
      new Date(event.dateTime).getTime() > now
  );

  function handleBook(event) {
    // Temporary handler until Part E.
    toast(
      `Selected: ${event.name}. Booking will be available soon.`,
      {
        icon: "🎟️",
      }
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Dashboard hero */}
      <div
        className="
          relative overflow-hidden rounded-3xl
          bg-linear-to-br from-slate-950
          via-primary-900 to-primary-600
          px-6 py-12 text-white
          sm:px-10 sm:py-16
        "
      >
        <div
          className="
            absolute -right-20 -top-20
            h-72 w-72 rounded-full bg-white/5
          "
        />

        <div
          className="
            absolute -bottom-24 right-20
            h-64 w-64 rounded-full bg-white/5
          "
        />

        <div className="relative max-w-2xl">
          <div
            className="
              inline-flex items-center gap-2
              rounded-full border border-white/20
              bg-white/10 px-4 py-2
              text-xs font-semibold
            "
          >
            <Sparkles size={15} />
            DISCOVER. BOOK. EXPERIENCE.
          </div>

          <h1 className="mt-5 text-3xl font-bold sm:text-5xl">
            Explore upcoming events
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-100 sm:text-base">
            Discover exciting conferences, live music,
            sports, workshops and unforgettable
            experiences near you.
          </p>
        </div>
      </div>

      {/* Statistics */}
      {!loading && !error && (
        <section
          aria-label="Event statistics"
          className="mt-6"
        >
          <EventStats events={upcomingEvents} />
        </section>
      )}

      {/* Events section header */}
      <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays
              size={24}
              className="text-primary-600"
            />

            <h2 className="text-2xl font-bold">
              Upcoming Events
            </h2>
          </div>

          {!loading && !error && (
            <p className="mt-1 text-sm text-slate-500">
              {upcomingEvents.length}{" "}
              {upcomingEvents.length === 1
                ? "event"
                : "events"}{" "}
              found
            </p>
          )}
        </div>

        <Button
          variant="outline"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh Events
        </Button>
      </div>

      {/* Error, loading and event states */}
      {error ? (
        <ErrorMessage
          message={error}
          onRetry={refresh}
        />
      ) : (
        <EventGrid
          events={upcomingEvents}
          loading={loading}
          onBook={handleBook}
          now={now}
        />
      )}
    </section>
  );
}
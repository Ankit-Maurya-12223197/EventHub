import { CalendarX } from "lucide-react";

import EventCard from "./EventCard";
import EventCardSkeleton from "./EventCardSkeleton";
import EmptyState from "../common/EmptyState";

const gridClass =
  "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";

export default function EventGrid({
  events = [],
  loading = false,
  onBook,
  now,
}) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading events"
        aria-busy="true"
        className={gridClass}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarX}
        title="No upcoming events"
        message="There are no upcoming events right now. Please check back later."
      />
    );
  }

  return (
    <div className={gridClass}>
      {events.map((event) => (
        <EventCard
          key={event._id}
          event={event}
          onBook={onBook}
          now={now}
        />
      ))}
    </div>
  );
}
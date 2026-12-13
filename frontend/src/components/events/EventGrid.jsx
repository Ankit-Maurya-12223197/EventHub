import {
  CalendarX,
  SearchX,
} from "lucide-react";

import EventCard from "./EventCard";
import EventCardSkeleton from "./EventCardSkeleton";
import EmptyState from "../common/EmptyState";
import Button from "../common/Button";

const gridClass =
  "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";

export default function EventGrid({
  events = [],
  loading = false,
  onBook,
  now,
  isFiltered = false,
  onClearFilters,
}) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading events"
        aria-busy="true"
        className={gridClass}
      >
        {Array.from(
          { length: 6 },
          (_, index) => (
            <EventCardSkeleton key={index} />
          )
        )}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={isFiltered ? SearchX : CalendarX}
        title={
          isFiltered
            ? "No matching events"
            : "No upcoming events"
        }
        message={
          isFiltered
            ? "Try changing your search or clearing the filters."
            : "There are no upcoming events right now. Please check back later."
        }
      >
        {isFiltered && onClearFilters && (
          <Button
            variant="outline"
            onClick={onClearFilters}
          >
            Reset Search
          </Button>
        )}
      </EmptyState>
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
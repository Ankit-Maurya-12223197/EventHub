import {
  useState,
  useEffect,
  useMemo,
} from "react";

import { useSearchParams } from "react-router-dom";

import {
  CalendarDays,
  RefreshCw,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// Custom hooks
import { useEvents } from "../hooks/useEvents";
import { useEventSearch } from "../hooks/useEventSearch";
import { useDebounce } from "../hooks/useDebounce";

// Event components
import EventGrid from "../components/events/EventGrid";
import EventStats from "../components/events/EventStats";
import EventSearchBar from "../components/events/EventSearchBar";
import EventFilters from "../components/events/EventFilters";

// Booking components
import BookingModal from "../components/bookings/BookingModal";
import BookingSuccess from "../components/bookings/BookingSuccess";

// Common components
import Pagination from "../components/common/Pagination";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";

// Utilities
import {
  DEFAULT_FILTERS,
  FILTER_KEYS,
  parseSearchParams,
  buildSearchParams,
  hasActiveFilters,
} from "../utils/searchUtils";

// Debounced search input
function SearchInput({
  initialValue,
  onSearch,
}) {
  const [value, setValue] =
    useState(initialValue);

  const debouncedValue =
    useDebounce(value, 400);

  useEffect(() => {
    if (debouncedValue.trim() !== initialValue) {
      onSearch(debouncedValue.trim());
    }
  }, [
    debouncedValue,
    initialValue,
    onSearch,
  ]);

  return (
    <EventSearchBar
      value={value}
      onChange={setValue}
    />
  );
}

export default function EventsPage() {
  // URL search parameters
  const [searchParams, setSearchParams] =
    useSearchParams();

  const filters = useMemo(
    () => parseSearchParams(searchParams),
    [searchParams]
  );

  // UI states
  const [showFilters, setShowFilters] =
    useState(true);

  const [now, setNow] = useState(Date.now);

  // Booking states
  const [selectedEvent, setSelectedEvent] =
    useState(null);

  const [confirmedBooking, setConfirmedBooking] =
    useState(null);

  // Complete upcoming events list
  const {
    events: allEvents,
    loading: statsLoading,
    error: statsError,
    refresh: refreshStats,
  } = useEvents();

  // Filtered and paginated events
  const {
    events,
    pagination,
    loading,
    error,
    refresh,
  } = useEventSearch(filters);

  // Update current time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Generate unique event categories
  const categories = useMemo(() => {
    const uniqueCategories = new Map();

    allEvents.forEach((event) => {
      const category = event.category.trim();

      const key = category.toLowerCase();

      if (!uniqueCategories.has(key)) {
        uniqueCategories.set(key, category);
      }
    });

    if (filters.category) {
      uniqueCategories.set(
        filters.category.toLowerCase(),
        filters.category
      );
    }

    return Array.from(
      uniqueCategories.values()
    ).sort((a, b) => a.localeCompare(b));
  }, [allEvents, filters.category]);

  // Check active filters
  const isFiltered = hasActiveFilters(filters);

  const activeFilterCount = FILTER_KEYS.filter(
    (key) =>
      key !== "name" &&
      filters[key] !== ""
  ).length;

  // Remount filter form when applied filters change
  const filterFormKey = JSON.stringify(
    FILTER_KEYS
      .filter((key) => key !== "name")
      .map((key) => filters[key])
  );

  // ==============================
  // Search and Filter Handlers
  // ==============================

  function handleSearch(name) {
    setSearchParams(
      (previous) => {
        const current =
          parseSearchParams(previous);

        return buildSearchParams({
          ...current,
          name,
          page: 1,
        });
      },
      { replace: true }
    );
  }

  function handleApplyFilters(values) {
    setSearchParams((previous) =>
      buildSearchParams({
        ...parseSearchParams(previous),
        ...values,
        page: 1,
      })
    );
  }

  function handleClearFilters() {
    setSearchParams(
      buildSearchParams({
        ...DEFAULT_FILTERS,
        page: 1,
      })
    );
  }

  function handlePageChange(page) {
    setSearchParams((previous) =>
      buildSearchParams({
        ...parseSearchParams(previous),
        page,
      })
    );
  }

  function handleRefresh() {
    refreshStats();
    refresh();
  }

  // ==============================
  // Ticket Booking Handlers
  // ==============================

  function handleBook(event) {
    setConfirmedBooking(null);
    setSelectedEvent(event);
  }

  function handleCloseBooking() {
    setSelectedEvent(null);
  }

  function handleBookingSuccess(booking) {
    setConfirmedBooking({
      booking,
      eventName: selectedEvent.name,
    });

    setSelectedEvent(null);

    // Refresh event cards and dashboard statistics
    refresh();
    refreshStats();
  }

  function handleCloseConfirmation() {
    setConfirmedBooking(null);
  }

  function handleAvailabilityChange() {
    // Refresh availability after booking conflicts
    refresh();
    refreshStats();
  }

  // ==============================
  // Render Dashboard
  // ==============================

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Hero Section */}
      <div
        className="
          relative overflow-hidden rounded-3xl
          bg-linear-to-br from-slate-950
          via-primary-900 to-primary-600
          px-6 py-12 text-white
          sm:px-10 sm:py-16
        "
      >
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
            <Sparkles size={15} />
            DISCOVER. BOOK. EXPERIENCE.
          </div>

          <h1 className="mt-5 text-3xl font-bold sm:text-5xl">
            Explore upcoming events
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-primary-100 sm:text-base">
            Discover exciting conferences,
            live music, sports, workshops
            and unforgettable experiences.
          </p>
        </div>
      </div>

      {/* Dashboard Statistics */}
      {!statsLoading && !statsError && (
        <section
          aria-label="Event statistics"
          className="mt-6"
        >
          <EventStats
            events={allEvents}
            now={now}
          />
        </section>
      )}

      {/* Search and Filter Panel */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchInput
            key={filters.name}
            initialValue={filters.name}
            onSearch={handleSearch}
          />

          <Button
            variant="outline"
            onClick={() =>
              setShowFilters((previous) => !previous)
            }
            aria-expanded={showFilters}
            aria-controls="advanced-event-filters"
          >
            <SlidersHorizontal size={18} />

            Filters

            {activeFilterCount > 0 && (
              <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs text-primary-700">
                {activeFilterCount}
              </span>
            )}

            {showFilters ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </Button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div
            id="advanced-event-filters"
            className="mt-5 border-t border-slate-100 pt-5"
          >
            <EventFilters
              key={filterFormKey}
              filters={filters}
              categories={categories}
              onApply={handleApplyFilters}
              onClear={handleClearFilters}
            />
          </div>
        )}
      </div>

      {/* Active Filters */}
      {isFiltered && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-500">
            Active filters:
          </span>

          {FILTER_KEYS.filter(
            (key) => filters[key] !== ""
          ).map((key) => (
            <span
              key={key}
              className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700"
            >
              {key}: {filters[key]}
            </span>
          ))}

          <button
            type="button"
            onClick={handleClearFilters}
            className="text-sm font-medium text-primary-600 hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results Header */}
      <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays
              size={24}
              className="text-primary-600"
            />

            <h2 className="text-2xl font-bold">
              {isFiltered
                ? "Search Results"
                : "Upcoming Events"}
            </h2>
          </div>

          {!loading && !error && (
            <p
              aria-live="polite"
              className="mt-1 text-sm text-slate-500"
            >
              {pagination.totalEvents}{" "}
              {pagination.totalEvents === 1
                ? "event"
                : "events"}{" "}
              found
            </p>
          )}
        </div>

        <Button
          variant="outline"
          onClick={handleRefresh}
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

      {/* Event Results */}
      {error ? (
        <ErrorMessage
          message={error}
          onRetry={refresh}
        />
      ) : (
        <>
          <EventGrid
            events={events}
            loading={loading}
            onBook={handleBook}
            now={now}
            isFiltered={isFiltered}
            onClearFilters={handleClearFilters}
          />

          {/* Pagination */}
          {!loading && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalEvents={pagination.totalEvents}
              limit={pagination.limit}
              onPageChange={handlePageChange}
            />
          )}

          {/* Invalid or Empty Page */}
          {!loading &&
            events.length === 0 &&
            filters.page > 1 && (
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  onClick={() =>
                    handlePageChange(1)
                  }
                >
                  Return to first page
                </Button>
              </div>
            )}
        </>
      )}

      {/* Ticket Booking Modal */}
      {selectedEvent && (
        <BookingModal
          key={selectedEvent._id}
          event={selectedEvent}
          now={now}
          onClose={handleCloseBooking}
          onSuccess={handleBookingSuccess}
          onAvailabilityChange={
            handleAvailabilityChange
          }
        />
      )}

      {/* Booking Confirmation Modal */}
      {confirmedBooking && (
        <BookingSuccess
          booking={confirmedBooking.booking}
          eventName={confirmedBooking.eventName}
          onClose={handleCloseConfirmation}
        />
      )}
    </section>
  );
}
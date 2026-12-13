import {
  useState,
  useEffect,
} from "react";

import { Link } from "react-router-dom";

import {
  Ticket,
  RefreshCw,
  CalendarDays,
  ArrowRight,
  SearchX,
} from "lucide-react";

import toast from "react-hot-toast";

// Custom hook
import { useBookings } from "../hooks/useBookings";

// Booking components
import BookingCard from "../components/bookings/BookingCard";
import BookingStats from "../components/bookings/BookingStats";
import BookingFilters from "../components/bookings/BookingFilters";
import CancelBookingModal from "../components/bookings/CancelBookingModal";

// Common components
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";

// Utilities
import {
  filterBookings,
} from "../utils/bookingUtils";

export default function MyBookingsPage() {
  const {
    bookings,
    loading,
    error,
    refresh,
  } = useBookings();

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [selectedBooking, setSelectedBooking] =
    useState(null);

  const [now, setNow] = useState(Date.now);

  // Keep cancellation eligibility up to date.
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const filteredBookings = filterBookings(
    bookings,
    statusFilter
  );

  function handleCancel(booking) {
    setSelectedBooking(booking);
  }

  function handleCloseCancellation() {
    setSelectedBooking(null);
  }

  function handleCancellationSuccess() {
    setSelectedBooking(null);

    toast.success(
      "Booking cancelled successfully"
    );

    refresh();
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Hero section */}
      <div
        className="
          relative overflow-hidden rounded-3xl
          bg-linear-to-br from-slate-950
          via-primary-900 to-primary-600
          px-6 py-10 text-white
          sm:px-10 sm:py-14
        "
      >
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
            <Ticket size={15} />
            YOUR EVENT JOURNEY
          </div>

          <h1 className="mt-5 text-3xl font-bold sm:text-5xl">
            My Bookings
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-primary-100 sm:text-base">
            View your booking history, manage
            your tickets and keep track of your
            upcoming experiences.
          </p>

          <Link
            to="/events"
            className="
              mt-6 inline-flex items-center gap-2
              rounded-xl bg-white px-5 py-3
              text-sm font-semibold text-primary-700
              transition-colors hover:bg-primary-50
            "
          >
            Explore More Events
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>

      {/* Booking statistics */}
      {!loading && !error && (
        <section
          aria-label="Booking statistics"
          className="mt-6"
        >
          <BookingStats bookings={bookings} />
        </section>
      )}

      {/* Booking history header */}
      <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-2">
            <CalendarDays
              size={24}
              className="text-primary-600"
            />

            <h2 className="text-2xl font-bold">
              Booking History
            </h2>
          </div>

          {!loading && !error && (
            <p
              aria-live="polite"
              className="mt-1 text-sm text-slate-500"
            >
              {filteredBookings.length}{" "}
              {filteredBookings.length === 1
                ? "booking"
                : "bookings"}{" "}
              found
            </p>
          )}
        </div>

        <Button
          variant="outline"
          disabled={loading}
          onClick={refresh}
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh Bookings
        </Button>
      </div>

      {/* Loading state */}
      {loading && (
        <div
          role="status"
          aria-label="Loading bookings"
          aria-busy="true"
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {Array.from(
            { length: 4 },
            (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="
                  animate-pulse rounded-2xl
                  border border-slate-200
                  bg-white p-6
                "
              >
                <div className="flex gap-4">
                  <div className="h-14 w-14 rounded-xl bg-slate-200" />

                  <div className="flex-1 space-y-3">
                    <div className="h-5 w-3/4 rounded bg-slate-200" />
                    <div className="h-4 w-1/2 rounded bg-slate-100" />
                  </div>
                </div>

                <div className="mt-6 h-24 rounded-xl bg-slate-100" />

                <div className="mt-4 h-16 rounded-xl bg-slate-100" />
              </div>
            )
          )}
        </div>
      )}

      {/* API error */}
      {!loading && error && (
        <ErrorMessage
          message={error}
          onRetry={refresh}
        />
      )}

      {/* Empty booking history */}
      {!loading &&
        !error &&
        bookings.length === 0 && (
          <EmptyState
            icon={Ticket}
            title="No bookings yet"
            message="You haven't booked any events. Discover upcoming events and book your first ticket."
          >
            <Link
              to="/events"
              className="
                inline-flex items-center gap-2
                rounded-xl bg-primary-600
                px-5 py-3 text-sm font-semibold
                text-white hover:bg-primary-700
              "
            >
              Explore Events
              <ArrowRight size={17} />
            </Link>
          </EmptyState>
        )}

      {/* Booking filters and results */}
      {!loading &&
        !error &&
        bookings.length > 0 && (
          <>
            <BookingFilters
              value={statusFilter}
              onChange={setStatusFilter}
              bookings={bookings}
            />

            <div className="mt-6">
              {filteredBookings.length === 0 ? (
                <EmptyState
                  icon={SearchX}
                  title="No matching bookings"
                  message="There are no bookings with the selected status."
                >
                  <Button
                    variant="outline"
                    onClick={() =>
                      setStatusFilter("ALL")
                    }
                  >
                    View All Bookings
                  </Button>
                </EmptyState>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {filteredBookings.map(
                    (booking) => (
                      <BookingCard
                        key={booking._id}
                        booking={booking}
                        now={now}
                        onCancel={handleCancel}
                      />
                    )
                  )}
                </div>
              )}
            </div>
          </>
        )}

      {/* Cancellation confirmation modal */}
      {selectedBooking && (
        <CancelBookingModal
          key={selectedBooking._id}
          booking={selectedBooking}
          now={now}
          onClose={handleCloseCancellation}
          onSuccess={handleCancellationSuccess}
          onRefresh={refresh}
        />
      )}
    </section>
  );
}
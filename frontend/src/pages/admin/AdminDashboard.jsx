import {
  useState,
  useMemo,
} from "react";

import {
  ShieldCheck,
  Plus,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import toast from "react-hot-toast";

// Hooks
import { useEvents } from "../../hooks/useEvents";
import { useEventSearch } from "../../hooks/useEventSearch";
import { useDebounce } from "../../hooks/useDebounce";

// Admin components
import AdminStats from "../../components/admin/AdminStats";
import AdminEventTable from "../../components/admin/AdminEventTable";
import EventFormModal from "../../components/admin/EventFormModal";
import AddSeatsModal from "../../components/admin/AddSeatsModal";
import DeleteEventModal from "../../components/admin/DeleteEventModal";

// Existing components
import EventSearchBar from "../../components/events/EventSearchBar";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import ErrorMessage from "../../components/common/ErrorMessage";

// Utilities
import {
  DEFAULT_FILTERS,
  PAGE_SIZE,
} from "../../utils/searchUtils";

export default function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [modal, setModal] = useState(null);

  const debouncedSearch = useDebounce(
    search,
    400
  );

  const filters = useMemo(
    () => ({
      ...DEFAULT_FILTERS,
      name: debouncedSearch.trim(),
      page,
      limit: PAGE_SIZE,
    }),
    [debouncedSearch, page]
  );

  // All upcoming events for statistics
  const {
    events: allEvents,
    loading: statsLoading,
    error: statsError,
    refresh: refreshStats,
  } = useEvents();

  // Paginated events for management table
  const {
    events,
    pagination,
    loading,
    error,
    refresh,
  } = useEventSearch(filters);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleRefresh() {
    refresh();
    refreshStats();
  }

  // Modal handlers
  function handleCreate() {
    setModal({
      type: "create",
      event: null,
    });
  }

  function handleEdit(event) {
    setModal({
      type: "edit",
      event,
    });
  }

  function handleAddSeats(event) {
    setModal({
      type: "seats",
      event,
    });
  }

  function handleDelete(event) {
    setModal({
      type: "delete",
      event,
    });
  }

  function handleCloseModal() {
    setModal(null);
  }

  function handleMutationSuccess() {
    const messages = {
      create: "Event created successfully",
      edit: "Event updated successfully",
      seats: "Seats added successfully",
      delete: "Event deleted successfully",
    };

    toast.success(
      messages[modal?.type] ||
      "Operation completed successfully"
    );

    setModal(null);

    handleRefresh();
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-950 via-slate-900 to-primary-800 px-6 py-10 text-white sm:px-10 sm:py-14">

        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/5" />

        <div className="relative">

          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
            <ShieldCheck size={16} />
            ADMIN CONTROL PANEL
          </div>

          <h1 className="mt-5 text-3xl font-bold sm:text-5xl">
            Admin Dashboard
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Manage upcoming events, update event
            information and control ticket availability
            from one place.
          </p>
        </div>
      </div>

      {/* Statistics */}
      {!statsLoading && !statsError && (
        <section
          aria-label="Admin statistics"
          className="mt-6"
        >
          <AdminStats events={allEvents} />
        </section>
      )}

      {/* Statistics error */}
      {statsError && (
        <div className="mt-6">
          <ErrorMessage
            message="Unable to load dashboard statistics"
            onRetry={refreshStats}
          />
        </div>
      )}

      {/* Management header */}
      <div className="mb-6 mt-10 flex flex-wrap items-center justify-between gap-4">

        <div>
          <div className="flex items-center gap-2">
            <CalendarDays
              size={24}
              className="text-primary-600"
            />

            <h2 className="text-2xl font-bold">
              Manage Events
            </h2>
          </div>

          {!loading && !error && (
            <p className="mt-1 text-sm text-slate-500">
              {pagination.totalEvents} events found
            </p>
          )}
        </div>

        <Button onClick={handleCreate}>
          <Plus size={19} />
          Create Event
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">

        <EventSearchBar
          value={search}
          onChange={handleSearch}
        />

        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh Events
        </Button>
      </div>

      {/* Loading */}
      {loading && (
        <div
          role="status"
          aria-label="Loading admin events"
          aria-busy="true"
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
        >
          {Array.from(
            { length: 5 },
            (_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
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

      {/* Events table */}
      {!loading && !error && (
        <>
          <AdminEventTable
            events={events}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddSeats={handleAddSeats}
          />

          <div className="mt-6">
            <Pagination
              page={pagination.page}
              limit={pagination.limit}
              totalPages={pagination.totalPages}
              totalEvents={pagination.totalEvents}
              onPageChange={setPage}
            />
          </div>

          {events.length === 0 && page > 1 && (
            <div className="mt-4 text-center">
              <Button
                variant="outline"
                onClick={() => setPage(1)}
              >
                Return to first page
              </Button>
            </div>
          )}
        </>
      )}

      {/* Create or edit event */}
      {(modal?.type === "create" ||
        modal?.type === "edit") && (
        <EventFormModal
          key={modal.event?._id || "create"}
          event={modal.event}
          onClose={handleCloseModal}
          onSuccess={handleMutationSuccess}
        />
      )}

      {/* Add seats */}
      {modal?.type === "seats" && (
        <AddSeatsModal
          key={modal.event._id}
          event={modal.event}
          onClose={handleCloseModal}
          onSuccess={handleMutationSuccess}
        />
      )}

      {/* Delete event */}
      {modal?.type === "delete" && (
        <DeleteEventModal
          key={modal.event._id}
          event={modal.event}
          onClose={handleCloseModal}
          onSuccess={handleMutationSuccess}
        />
      )}
    </section>
  );
}
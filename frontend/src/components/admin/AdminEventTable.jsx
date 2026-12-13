import {
  Pencil,
  Trash2,
  Plus,
  CalendarDays,
} from "lucide-react";

import Button from "../common/Button";
import EmptyState from "../common/EmptyState";

import {
  formatCurrency,
  formatDate,
} from "../../utils/formatters";

export default function AdminEventTable({
  events,
  onEdit,
  onDelete,
  onAddSeats,
}) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="No events found"
        message="Create a new event or try another search."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left text-sm">

          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-4">
                Event
              </th>

              <th scope="col" className="px-5 py-4">
                Category
              </th>

              <th scope="col" className="px-5 py-4">
                Date & Venue
              </th>

              <th scope="col" className="px-5 py-4">
                Price
              </th>

              <th scope="col" className="px-5 py-4">
                Seats
              </th>

              <th scope="col" className="px-5 py-4">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {events.map((event) => (
              <tr
                key={event._id}
                className="transition-colors hover:bg-slate-50"
              >
                <td className="px-5 py-5">
                  <p className="font-semibold text-slate-900">
                    {event.name}
                  </p>

                  <p className="mt-1 font-mono text-xs text-slate-500">
                    {event.eventCode}
                  </p>
                </td>

                <td className="px-5 py-5">
                  <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
                    {event.category}
                  </span>
                </td>

                <td className="px-5 py-5">
                  <p className="font-medium">
                    {formatDate(event.dateTime)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {event.venue}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-5 font-semibold">
                  {event.ticketPrice === 0
                    ? "Free"
                    : formatCurrency(event.ticketPrice)}
                </td>

                <td className="px-5 py-5">
                  <p
                    className={`font-semibold ${
                      event.availableSeats === 0
                        ? "text-red-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {event.availableSeats}
                  </p>

                  <p className="text-xs text-slate-500">
                    {event.availableSeats === 0
                      ? "Sold out"
                      : "Available"}
                  </p>
                </td>

                <td className="px-5 py-5">
                  <div className="flex items-center gap-2">

                    <Button
                      variant="outline"
                      aria-label={`Add seats to ${event.name}`}
                      onClick={() => onAddSeats(event)}
                    >
                      <Plus size={15} />
                      Seats
                    </Button>

                    <button
                      type="button"
                      aria-label={`Edit ${event.name}`}
                      title="Edit event"
                      onClick={() => onEdit(event)}
                      className="rounded-lg p-2 text-primary-600 hover:bg-primary-50"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${event.name}`}
                      title="Delete event"
                      onClick={() => onDelete(event)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>

                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
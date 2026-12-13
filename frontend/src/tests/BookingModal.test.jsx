import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import BookingModal from "../components/bookings/BookingModal";
import { bookingApi } from "../api/bookingApi";

vi.mock("../api/bookingApi", () => ({
  bookingApi: {
    bookTickets: vi.fn(),
  },
}));

const mockEvent = {
  _id: "event123",
  eventCode: "EVT101",
  name: "Tech Innovation Summit",
  category: "Technology",
  venue: "New Delhi",
  dateTime: new Date(
    Date.now() + 86400000
  ).toISOString(),
  ticketPrice: 499,
  availableSeats: 5,
};

const mockBooking = {
  _id: "booking123",
  eventId: "event123",
  tickets: 2,
  ticketPrice: 499,
  totalPrice: 998,
  status: "CONFIRMED",
};

function renderModal(overrides = {}) {
  const props = {
    event: mockEvent,
    now: Date.now(),
    onClose: vi.fn(),
    onSuccess: vi.fn(),
    onAvailabilityChange: vi.fn(),
    ...overrides,
  };

  return {
    ...render(<BookingModal {...props} />),
    props,
  };
}

describe("Booking Modal", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    bookingApi.bookTickets.mockResolvedValue({
      success: true,
      booking: mockBooking,
    });
  });

  it("should display event details", () => {
    renderModal();

    expect(
      screen.getByRole("dialog")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Tech Innovation Summit")
    ).toBeInTheDocument();

    expect(
      screen.getByText("New Delhi")
    ).toBeInTheDocument();
  });

  it("should initialize quantity to one", () => {
    renderModal();

    expect(
      screen.getByLabelText("Ticket quantity")
    ).toHaveTextContent("1");
  });

  it("should increase ticket quantity", async () => {
    const user = userEvent.setup();

    renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    expect(
      screen.getByLabelText("Ticket quantity")
    ).toHaveTextContent("2");
  });

  it("should decrease ticket quantity", async () => {
    const user = userEvent.setup();

    renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: "Decrease ticket quantity",
      })
    );

    expect(
      screen.getByLabelText("Ticket quantity")
    ).toHaveTextContent("1");
  });

  it("should prevent quantity below one", () => {
    renderModal();

    expect(
      screen.getByRole("button", {
        name: "Decrease ticket quantity",
      })
    ).toBeDisabled();
  });

  it("should prevent quantity above available seats", async () => {
    const user = userEvent.setup();

    renderModal({
      event: {
        ...mockEvent,
        availableSeats: 2,
      },
    });

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    ).toBeDisabled();
  });

  it("should update total price when quantity changes", async () => {
    const user = userEvent.setup();

    renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    expect(
      screen.getByLabelText("Total price")
    ).toHaveTextContent("₹998");
  });

  it("should support free events", () => {
    renderModal({
      event: {
        ...mockEvent,
        ticketPrice: 0,
      },
    });

    expect(
      screen.getByLabelText("Total price")
    ).toHaveTextContent("Free");
  });

  it("should disable booking for sold-out events", () => {
    renderModal({
      event: {
        ...mockEvent,
        availableSeats: 0,
      },
    });

    expect(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    ).toBeDisabled();
  });

  it("should disable booking for past events", () => {
    renderModal({
      event: {
        ...mockEvent,
        dateTime: new Date(
          Date.now() - 86400000
        ).toISOString(),
      },
    });

    expect(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    ).toBeDisabled();
  });

  it("should submit the selected ticket quantity", async () => {
    const user = userEvent.setup();

    renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      bookingApi.bookTickets
    ).toHaveBeenCalledWith("event123", 2);
  });

  it("should call onSuccess after successful booking", async () => {
    const user = userEvent.setup();

    const { props } = renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      props.onSuccess
    ).toHaveBeenCalledWith(mockBooking);
  });

  it("should prevent duplicate booking submissions", async () => {
    bookingApi.bookTickets.mockImplementation(
      () => new Promise(() => {})
    );

    const user = userEvent.setup();

    renderModal();

    const button = screen.getByRole("button", {
      name: "Confirm Booking",
    });

    await user.dblClick(button);

    expect(button).toBeDisabled();

    expect(
      bookingApi.bookTickets
    ).toHaveBeenCalledTimes(1);
  });

  it("should display booking API errors", async () => {
    bookingApi.bookTickets.mockRejectedValue(
      new Error("Unable to book tickets")
    );

    const user = userEvent.setup();

    renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to book tickets"
    );
  });

  it("should refresh availability after a booking conflict", async () => {
    const conflict = Object.assign(
      new Error("Insufficient available seats"),
      { status: 409 }
    );

    bookingApi.bookTickets.mockRejectedValue(
      conflict
    );

    const user = userEvent.setup();

    const { props } = renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Insufficient available seats"
    );

    expect(
      props.onAvailabilityChange
    ).toHaveBeenCalled();
  });

  it("should close the modal when requested", async () => {
    const user = userEvent.setup();

    const { props } = renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Close modal",
      })
    );

    expect(props.onClose).toHaveBeenCalled();
  });

  it("should prevent closing while submitting", async () => {
    bookingApi.bookTickets.mockImplementation(
      () => new Promise(() => {})
    );

    const user = userEvent.setup();

    renderModal();

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Close modal",
      })
    ).toBeDisabled();
  });
});
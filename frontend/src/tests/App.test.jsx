import {
  describe,
  it,
  expect,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { MemoryRouter } from "react-router-dom";

import App from "../App";

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe("EventHub Application", () => {
  it("should render the home page", () => {
    renderApp();

    expect(
      screen.getByRole("heading", {
        name: /your next unforgettable experience/i,
      })
    ).toBeInTheDocument();
  });

  it("should render the login page", () => {
    renderApp("/login");

    expect(
      screen.getByRole("heading", {
        name: "Login",
      })
    ).toBeInTheDocument();
  });

  it("should render the 404 page for unknown routes", () => {
    renderApp("/unknown-page");

    expect(
      screen.getByRole("heading", {
        name: "Page Not Found",
      })
    ).toBeInTheDocument();
  });

  it("should navigate to the events page", async () => {
    const user = userEvent.setup();

    renderApp();

    await user.click(
      screen.getByRole("link", {
        name: "Events",
        exact: true,
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Explore Events",
      })
    ).toBeInTheDocument();
  });

  it("should open and close the mobile menu", async () => {
    const user = userEvent.setup();

    renderApp();

    await user.click(
      screen.getByRole("button", {
        name: "Open menu",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Close menu",
      })
    ).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Close menu",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Open menu",
      })
    ).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });
});
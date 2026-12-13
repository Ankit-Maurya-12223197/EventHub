import { useState } from "react";

import {
  Link,
  NavLink,
} from "react-router-dom";

import {
  Ticket,
  Menu,
  X,
} from "lucide-react";

const links = [
  {
    label: "Home",
    path: "/",
  },
  {
    label: "Events",
    path: "/events",
  },
  {
    label: "My Bookings",
    path: "/my-bookings",
  },
];

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium
   transition-colors ${
     isActive
       ? "bg-primary-50 text-primary-600"
       : "text-slate-600 hover:text-primary-600"
   }`;

export default function Navbar() {
  const [menuOpen, setMenuOpen] =
    useState(false);

  return (
    <header
      className="
        sticky top-0 z-50
        border-b border-slate-200
        bg-white/95 backdrop-blur
      "
    >
      <nav
        className="
          mx-auto flex h-16 max-w-7xl
          items-center justify-between
          px-4 sm:px-6 lg:px-8
        "
      >
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="
              rounded-lg bg-primary-600
              p-2 text-white
            "
          >
            <Ticket size={22} />
          </div>

          <span className="text-xl font-bold">
            Event
            <span className="text-primary-600">
              Hub
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={navLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop authentication */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="
              text-sm font-medium
              text-slate-600
              hover:text-primary-600
            "
          >
            Login
          </Link>

          <Link
            to="/register"
            className="
              rounded-lg bg-primary-600
              px-4 py-2 text-sm font-semibold
              text-white hover:bg-primary-700
            "
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="rounded-lg p-2 md:hidden"
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="
            space-y-2 border-t
            border-slate-200 p-4 md:hidden
          "
        >
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={(state) =>
                `block ${navLinkClass(state)}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="grid grid-cols-2 gap-3 pt-3">
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="
                rounded-lg border border-slate-300
                py-2 text-center text-sm font-medium
              "
            >
              Login
            </Link>

            <Link
              to="/register"
              onClick={() => setMenuOpen(false)}
              className="
                rounded-lg bg-primary-600
                py-2 text-center text-sm
                font-medium text-white
              "
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
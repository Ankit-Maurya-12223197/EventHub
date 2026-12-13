import { Ticket } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div
        className="
          mx-auto grid max-w-7xl
          gap-8 px-4 py-10
          sm:px-6 md:grid-cols-3 lg:px-8
        "
      >
        <div>
          <Link
            to="/"
            className="
              flex items-center gap-2
              text-xl font-bold text-white
            "
          >
            <Ticket className="text-primary-400" />

            EventHub
          </Link>

          <p className="mt-3 max-w-sm text-sm leading-relaxed">
            Discover exciting events, book tickets
            effortlessly and create unforgettable
            experiences.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-white">
            Quick Links
          </h3>

          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link to="/" className="hover:text-white">
              Home
            </Link>

            <Link to="/events" className="hover:text-white">
              Explore Events
            </Link>

            <Link
              to="/my-bookings"
              className="hover:text-white"
            >
              My Bookings
            </Link>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-white">
            About EventHub
          </h3>

          <p className="mt-3 text-sm leading-relaxed">
            A modern event ticket booking platform
            built to make event discovery and
            ticket management simple.
          </p>
        </div>
      </div>

      <div
        className="
          border-t border-slate-800
          px-4 py-5 text-center text-sm
          text-slate-400
        "
      >
        © {new Date().getFullYear()} EventHub.
        All rights reserved.
      </div>
    </footer>
  );
}
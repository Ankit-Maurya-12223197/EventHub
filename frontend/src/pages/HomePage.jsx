import { Link } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  Ticket,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Discover Events",
    description:
      "Explore upcoming events across multiple categories.",
  },
  {
    icon: Ticket,
    title: "Easy Booking",
    description:
      "Book your tickets quickly and manage them in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Platform",
    description:
      "Enjoy secure authentication and reliable ticket management.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero section */}
      <section
        className="
          bg-linear-to-br from-slate-950
          via-primary-900 to-primary-700
          text-white
        "
      >
        <div
          className="
            mx-auto max-w-7xl
            px-4 py-20 text-center
            sm:px-6 sm:py-28 lg:px-8
          "
        >
          <span
            className="
              inline-flex rounded-full
              border border-white/20
              bg-white/10 px-4 py-2
              text-sm text-primary-100
            "
          >
            Discover. Book. Experience.
          </span>

          <h1
            className="
              mx-auto mt-6 max-w-4xl
              text-4xl font-bold tracking-tight
              sm:text-5xl lg:text-6xl
            "
          >
            Your next unforgettable
            experience starts here.
          </h1>

          <p
            className="
              mx-auto mt-6 max-w-2xl
              text-base leading-relaxed
              text-primary-100 sm:text-lg
            "
          >
            Discover exciting events, explore
            new experiences and book your
            tickets with EventHub.
          </p>

          <div
            className="
              mt-8 flex flex-col
              justify-center gap-4
              sm:flex-row
            "
          >
            <Link
              to="/events"
              className="
                inline-flex items-center
                justify-center gap-2
                rounded-xl bg-white
                px-6 py-3 font-semibold
                text-primary-700
                hover:bg-primary-50
              "
            >
              Explore Events

              <ArrowRight size={18} />
            </Link>

            <Link
              to="/register"
              className="
                rounded-xl border
                border-white/30 px-6 py-3
                font-semibold hover:bg-white/10
              "
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Features section */}
      <section
        className="
          mx-auto max-w-7xl
          px-4 py-16 sm:px-6 lg:px-8
        "
      >
        <div className="text-center">
          <h2 className="text-3xl font-bold">
            Why EventHub?
          </h2>

          <p className="mt-3 text-slate-500">
            Everything you need for a seamless
            event booking experience.
          </p>
        </div>

        <div
          className="
            mt-10 grid gap-6
            md:grid-cols-3
          "
        >
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="
                  rounded-2xl border
                  border-slate-200 bg-white
                  p-7 shadow-sm
                "
              >
                <div
                  className="
                    inline-flex rounded-xl
                    bg-primary-50 p-4
                    text-primary-600
                  "
                >
                  <Icon size={28} />
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-relaxed text-slate-500">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
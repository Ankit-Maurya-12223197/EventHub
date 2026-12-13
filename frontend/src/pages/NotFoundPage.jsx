import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section
      className="
        flex min-h-[65vh] flex-col
        items-center justify-center
        px-4 py-16 text-center
      "
    >
      <h1
        className="
          text-8xl font-extrabold
          text-primary-600
        "
      >
        404
      </h1>

      <h2 className="mt-4 text-2xl font-bold">
        Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-slate-500">
        The page you are looking for does not
        exist or may have been moved.
      </p>

      <Link
        to="/"
        className="
          mt-7 inline-flex items-center
          gap-2 rounded-lg bg-primary-600
          px-5 py-3 font-semibold text-white
          hover:bg-primary-700
        "
      >
        <ArrowLeft size={18} />

        Back to Home
      </Link>
    </section>
  );
}
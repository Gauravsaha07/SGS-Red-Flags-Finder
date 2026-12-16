import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <img
        src="/images/not-found-404.svg"
        alt="Page not found illustration"
        className="h-52 w-auto"
      />
      <h1 className="mt-6 font-display text-3xl font-extrabold text-slate-900">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600 sm:text-base">
        The page you&apos;re looking for doesn&apos;t exist. Head back home or pick an
        analyzer below.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          to="/rent"
          className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
        >
          Rent Analyzer
        </Link>
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Home,
  Briefcase,
  FileWarning,
  Trash2,
  ArrowRight,
  Flag,
  Calendar,
  PlusCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { fetchReportsApi, deleteReportApi } from "../lib/api";
import ConfirmModal from "../components/common/ConfirmModal";

const FILTERS = [
  { id: "all", label: "All Reports" },
  { id: "rent", label: "Rent Agreements" },
  { id: "offer", label: "Offer Letters" },
  { id: "notice", label: "Legal / Bank Notices" },
];

const TYPE_BADGES = {
  rent: { label: "Rent Agreement", icon: Home, color: "bg-blue-50 text-blue-700" },
  offer: { label: "Offer Letter", icon: Briefcase, color: "bg-indigo-50 text-indigo-700" },
  notice: { label: "Notice", icon: FileWarning, color: "bg-amber-50 text-amber-800" },
};

export default function HistoryPage() {
  const [filter, setFilter] = useState("all");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchReportsApi(filter);
      setReports(res.data || []);
    } catch (err) {
      toast.error(err.message || "Could not load saved reports.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReportApi(deleteTarget._id);
      setReports((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      toast.success("Report deleted.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.message || "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Saved Analysis Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Only your analysis summaries &amp; red flags are stored — never the original
            document.
          </p>
        </div>

        <Link
          to="/rent"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Analyze New Document</span>
        </Link>
      </div>

      {/* Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              filter === f.id
                ? "bg-blue-600 text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Reports Grid */}
      {loading ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-blue-100 bg-white p-10 text-center shadow-xs">
          <img
            src="/images/empty-reports.svg"
            alt="No saved reports yet"
            className="mx-auto h-40 w-auto"
          />
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            No Saved Reports Yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Analyze a Rent Agreement, Offer Letter, or Legal Notice and click &ldquo;Save
            Report&rdquo; to keep it here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/rent"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Check Rent Agreement
            </Link>
            <Link
              to="/offer"
              className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
              Check Offer Letter
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => {
            const meta = TYPE_BADGES[report.documentType] || TYPE_BADGES.rent;
            const Icon = meta.icon;
            const flagCount = report.redFlags?.length || 0;
            const score = report.riskScore ?? 0;

            return (
              <div
                key={report._id}
                className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${meta.color}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        score >= 70
                          ? "bg-red-50 text-red-700"
                          : score >= 40
                          ? "bg-amber-50 text-amber-800"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      Risk: {score}/100
                    </span>
                  </div>

                  <h3 className="mt-3 line-clamp-2 font-display text-lg font-bold text-slate-900">
                    {report.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {report.summary}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Flag className="h-3.5 w-3.5 text-red-500" />
                      {flagCount} Red Flag(s)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(report.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      to={`/history/${report._id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <span>Open Report</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(report)}
                      aria-label={`Delete ${report.title}`}
                      className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Saved Report?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Report"
        danger
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

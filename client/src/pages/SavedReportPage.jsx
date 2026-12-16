import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { fetchReportByIdApi } from "../lib/api";
import { getClientDocConfig } from "../config/documentTypes";
import ResultDashboard from "../components/analyzer/ResultDashboard";
import { ReportSkeleton } from "../components/common/SkeletonLoader";

export default function SavedReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetchReportByIdApi(id);
        if (active) setReport(res.data);
      } catch (err) {
        if (active) setError(err.message || "Could not load saved report.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <ReportSkeleton />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
          {error || "Report not found"}
        </h2>
        <Link
          to="/history"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Saved Reports
        </Link>
      </div>
    );
  }

  const config = getClientDocConfig(report.documentType);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="no-print mb-5">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Saved Reports</span>
        </Link>
      </div>

      <ResultDashboard
        config={config}
        result={{ ...report, isSupportedDocument: true }}
        language={report.language || "hinglish"}
        isSavedView
        reportTitle={report.title}
        createdAt={report.createdAt}
      />
    </div>
  );
}

import { useState } from "react";
import { Flag, Copy, Check, Quote, ShieldCheck, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

const SEVERITY_STYLES = {
  high: {
    badge: "bg-red-50 text-red-700 border-red-200",
    border: "border-red-100",
    accent: "bg-red-500",
    label: "HIGH RISK",
  },
  medium: {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    border: "border-amber-100",
    accent: "bg-amber-500",
    label: "MEDIUM RISK",
  },
  low: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-emerald-100",
    accent: "bg-emerald-500",
    label: "LOW RISK",
  },
};

export default function RedFlagCard({
  flag,
  selected = false,
  onToggleSelect,
  selectable = true,
}) {
  const [copied, setCopied] = useState(false);
  const style = SEVERITY_STYLES[flag.severity] || SEVERITY_STYLES.medium;

  const handleCopyClause = async () => {
    try {
      await navigator.clipboard.writeText(flag.suggestedSaferClause || "");
      setCopied(true);
      toast.success("Safer clause copied!");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  return (
    <article
      className={`print-break-avoid relative overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition hover:shadow-md ${style.border}`}
    >
      <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${style.accent}`} />

      <div className="pl-2">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Flag className="mt-1 h-4 w-4 shrink-0 text-slate-700" />
            <div>
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${style.badge}`}
              >
                {style.label}
              </span>
              <h4 className="mt-1.5 font-display text-base font-bold text-slate-900 sm:text-lg">
                {flag.title}
              </h4>
            </div>
          </div>

          {selectable && onToggleSelect && (
            <label className="no-print inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-100">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelect(flag.id)}
                className="h-4 w-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Include in Draft</span>
            </label>
          )}
        </div>

        {/* Original Clause Quote Block */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <Quote className="h-3.5 w-3.5 text-blue-600" />
              <span>Exact Original Clause From Document</span>
            </div>
            {flag.quoteVerified === false && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                <AlertCircle className="h-3 w-3" />
                quote could not be verified
              </span>
            )}
          </div>
          <blockquote className="mt-1.5 text-xs leading-relaxed text-slate-800 italic sm:text-sm">
            &ldquo;{flag.originalClause}&rdquo;
          </blockquote>
        </div>

        {/* Simple Explanation & Why It Matters */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-blue-50 bg-blue-50/40 p-3.5">
            <p className="text-xs font-bold text-blue-800 uppercase">
              Simple Explanation
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {flag.simpleExplanation}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
            <p className="text-xs font-bold text-slate-700 uppercase">
              Why It Matters For You
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {flag.whyItMatters}
            </p>
          </div>
        </div>

        {/* Suggested Safer Clause */}
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 uppercase">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Suggested Safer Clause</span>
            </div>
            <button
              type="button"
              onClick={handleCopyClause}
              className="no-print inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Clause</span>
                </>
              )}
            </button>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-emerald-950">
            {flag.suggestedSaferClause}
          </p>
          {flag.suggestedSaferClauseSimple && (
            <p className="mt-2 border-t border-emerald-200/70 pt-2 text-xs leading-relaxed text-emerald-800">
              <strong>Simple meaning:</strong> {flag.suggestedSaferClauseSimple}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

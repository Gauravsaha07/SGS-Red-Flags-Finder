import { useState } from "react";
import { FilePlus2, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";

export default function MissingClausesList({ missingClauses = [] }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!missingClauses || missingClauses.length === 0) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-8 text-center text-sm font-medium text-emerald-800">
        Great news — major protective clauses appear to be covered in this document!
      </div>
    );
  }

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(idx);
      toast.success("Suggested clause copied!");
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      toast.error("Could not copy.");
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {missingClauses.map((item, idx) => (
        <div
          key={item.title + idx}
          className="print-break-avoid flex flex-col justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-xs"
        >
          <div>
            <div className="flex items-center gap-2 text-blue-700">
              <FilePlus2 className="h-5 w-5 shrink-0" />
              <h4 className="font-display text-base font-bold text-slate-900">
                {item.title}
              </h4>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-800">Why it matters: </strong>
              {item.whyImportant}
            </p>
          </div>

          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-wider text-blue-800 uppercase">
                Clause You Can Request
              </span>
              <button
                type="button"
                onClick={() => handleCopy(item.suggestedClause, idx)}
                className="no-print inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 shadow-xs hover:bg-blue-100"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-800 sm:text-sm">
              {item.suggestedClause}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

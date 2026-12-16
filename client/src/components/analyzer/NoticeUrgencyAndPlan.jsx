import { useState } from "react";
import {
  Clock,
  AlertOctagon,
  PhoneCall,
  FileCheck2,
  Ban,
  CheckSquare,
  Square,
  Building2,
  IndianRupee,
  Scale,
} from "lucide-react";

const URGENCY_THEME = {
  critical: {
    bg: "border-red-300 bg-red-50",
    badge: "bg-red-600 text-white",
    text: "text-red-950",
    label: "CRITICAL URGENCY",
  },
  high: {
    bg: "border-orange-300 bg-orange-50",
    badge: "bg-orange-600 text-white",
    text: "text-orange-950",
    label: "HIGH URGENCY",
  },
  medium: {
    bg: "border-amber-300 bg-amber-50",
    badge: "bg-amber-500 text-white",
    text: "text-amber-950",
    label: "MEDIUM URGENCY",
  },
  low: {
    bg: "border-emerald-300 bg-emerald-50",
    badge: "bg-emerald-600 text-white",
    text: "text-emerald-950",
    label: "LOW URGENCY",
  },
};

const CATEGORY_META = {
  do: { label: "What To Do", icon: CheckSquare, color: "bg-blue-50 text-blue-700" },
  dont: { label: "What NOT To Do", icon: Ban, color: "bg-red-50 text-red-700" },
  contact: { label: "Who To Contact", icon: PhoneCall, color: "bg-indigo-50 text-indigo-700" },
  document: { label: "Documents To Keep", icon: FileCheck2, color: "bg-emerald-50 text-emerald-700" },
};

function computeDaysRemaining(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const target = new Date(`${isoDate}T23:59:59`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function NoticeUrgencyBanner({ data }) {
  const urgency = (data.urgency || data.deadlineInfo?.urgency || "medium").toLowerCase();
  const theme = URGENCY_THEME[urgency] || URGENCY_THEME.medium;
  const deadlineDate = data.deadlineDate || data.deadlineInfo?.deadlineDate || "";
  const deadlineOriginalText =
    data.deadlineOriginalText ||
    data.deadlineInfo?.deadlineOriginalText ||
    "Document mein mention nahi hai";
  const urgencyReason = data.urgencyReason || data.deadlineInfo?.urgencyReason || "";
  const senderAndType =
    data.senderAndType || data.deadlineInfo?.senderAndType || "Mention nahi hai";
  const amountDemanded =
    data.amountDemanded || data.deadlineInfo?.amountDemanded || "Mention nahi hai";

  const daysLeft = computeDaysRemaining(deadlineDate);

  return (
    <div className="space-y-4">
      {/* Urgency Banner */}
      <div className={`rounded-2xl border p-4 sm:p-5 ${theme.bg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className={`h-5 w-5 shrink-0 ${theme.text}`} />
            <span className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${theme.badge}`}>
              {theme.label}
            </span>
          </div>
          {daysLeft !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1 text-xs font-extrabold text-slate-900 shadow-xs">
              <Clock className="h-3.5 w-3.5 text-blue-600" />
              {daysLeft > 0
                ? `${daysLeft} day(s) left (${deadlineDate})`
                : daysLeft === 0
                ? `Deadline is TODAY (${deadlineDate})`
                : `Deadline passed ${Math.abs(daysLeft)} day(s) ago (${deadlineDate})`}
            </span>
          )}
        </div>
        {urgencyReason && (
          <p className={`mt-2.5 text-sm leading-relaxed font-medium ${theme.text}`}>
            {urgencyReason}
          </p>
        )}
      </div>

      {/* Deadline Countdown + Original Wording + Key Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
            <Building2 className="h-4 w-4 text-blue-600" />
            <span>Sender &amp; Notice Type</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900">{senderAndType}</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase">
            <IndianRupee className="h-4 w-4 text-blue-600" />
            <span>Amount Demanded</span>
          </div>
          <p className="mt-2 text-sm font-bold text-slate-900">{amountDemanded}</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase">
            <Clock className="h-4 w-4 text-amber-600" />
            <span>Deadline &amp; Original Text</span>
          </div>
          <p className="mt-1.5 text-xs font-bold text-slate-900">
            {deadlineDate ? `Date: ${deadlineDate}` : "Exact calendar date not stated"}
          </p>
          <p className="mt-1 rounded-lg bg-white/80 p-2 text-xs text-slate-700 italic">
            &ldquo;{deadlineOriginalText}&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}

export function NoticeActionPlan({
  actionPlan = [],
  consequences = [],
  sectionsOrLawsMentioned = [],
}) {
  const [checkedSteps, setCheckedSteps] = useState({});

  const toggleStep = (idx) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-6">
      {/* Consequences & Sections */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 uppercase">
            <AlertOctagon className="h-4 w-4 text-red-600" />
            Consequences Mentioned in Notice
          </h4>
          {consequences && consequences.length > 0 ? (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              {consequences.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Mention nahi hai</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h4 className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 uppercase">
            <Scale className="h-4 w-4 text-blue-600" />
            Laws / Sections Cited
          </h4>
          {sectionsOrLawsMentioned && sectionsOrLawsMentioned.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {sectionsOrLawsMentioned.map((sec, idx) => (
                <span
                  key={idx}
                  className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800"
                >
                  {sec}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              No specific statutory section mentioned
            </p>
          )}
        </div>
      </div>

      {/* Step-by-step Action Checklist */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs sm:p-6">
        <h4 className="font-display text-lg font-bold text-slate-900">
          Ab Kya Karna Hai — Step-by-Step Action Plan
        </h4>
        <p className="mt-1 text-xs text-slate-500">
          Tick off each step as you complete it.
        </p>

        <div className="mt-4 space-y-3">
          {actionPlan.map((step, idx) => {
            const cat = CATEGORY_META[step.category] || CATEGORY_META.do;
            const Icon = cat.icon;
            const done = Boolean(checkedSteps[idx]);

            return (
              <div
                key={idx}
                onClick={() => toggleStep(idx)}
                role="checkbox"
                aria-checked={done}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleStep(idx);
                  }
                }}
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                  done
                    ? "border-emerald-200 bg-emerald-50/40 opacity-80"
                    : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/20"
                }`}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  className="mt-0.5 text-blue-600"
                  aria-label="Toggle step completion"
                >
                  {done ? (
                    <CheckSquare className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Square className="h-5 w-5 text-slate-400" />
                  )}
                </button>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">
                      Step {step.stepNumber || idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cat.color}`}
                    >
                      <Icon className="h-3 w-3" />
                      {cat.label}
                    </span>
                  </div>
                  <h5
                    className={`mt-1 text-sm font-bold text-slate-900 ${
                      done ? "line-through" : ""
                    }`}
                  >
                    {step.title}
                  </h5>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {step.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

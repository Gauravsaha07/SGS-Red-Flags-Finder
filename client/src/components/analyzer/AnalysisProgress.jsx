import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileSearch, Flag, Table2, MessageSquareText, CheckCircle2 } from "lucide-react";

const STEPS = [
  { label: "Reading document carefully", icon: FileSearch },
  { label: "Finding one-sided red flags", icon: Flag },
  { label: "Extracting key terms & dates", icon: Table2 },
  { label: "Preparing summary & draft tips", icon: MessageSquareText },
];

export default function AnalysisProgress() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 1700);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-10"
    >
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
          <FileSearch className="h-7 w-7 animate-pulse" />
        </div>
        <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
          DocuSaathi is scanning your document...
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Comparing clauses, numbers, and missing protections. Usually takes 5–12 seconds.
        </p>

        <div className="mt-8 space-y-3 text-left">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isDone = idx < activeStep;
            const isCurrent = idx === activeStep;

            return (
              <div
                key={step.label}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 transition-all ${
                  isCurrent
                    ? "border-blue-300 bg-blue-50/80 shadow-xs"
                    : isDone
                    ? "border-emerald-100 bg-emerald-50/50"
                    : "border-slate-100 bg-slate-50/50 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      isCurrent
                        ? "bg-blue-600 text-white"
                        : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <span
                    className={`text-sm font-semibold ${
                      isCurrent
                        ? "text-blue-900"
                        : isDone
                        ? "text-emerald-900"
                        : "text-slate-500"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {isCurrent && (
                  <span className="h-2.5 w-2.5 animate-ping rounded-full bg-blue-600" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

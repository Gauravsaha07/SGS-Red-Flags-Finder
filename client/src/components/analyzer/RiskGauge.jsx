import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function RiskGauge({
  score = 0,
  label = "Risk Score",
  reasoning = "",
}) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 850;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(eased * safeScore);
      if (next !== start) {
        start = next;
        setDisplayScore(next);
      }
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [safeScore]);

  const riskMeta =
    safeScore >= 70
      ? {
          text: "High Risk",
          stroke: "#dc2626",
          badgeBg: "bg-red-50 text-red-700 border-red-200",
        }
      : safeScore >= 40
      ? {
          text: "Moderate Risk",
          stroke: "#d97706",
          badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
        }
      : {
          text: "Low Risk",
          stroke: "#16a34a",
          badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };

  const radius = 58;
  const circumference = Math.PI * radius; // semicircle
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div className="print-break-avoid flex flex-col items-center justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-xs">
      <div className="flex w-full items-center justify-between">
        <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
          {label}
        </span>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${riskMeta.badgeBg}`}
        >
          {riskMeta.text}
        </span>
      </div>

      <div className="relative mt-3 flex flex-col items-center">
        <svg width="160" height="96" viewBox="0 0 160 96" aria-hidden="true">
          <path
            d="M 22 82 A 58 58 0 0 1 138 82"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <motion.path
            d="M 22 82 A 58 58 0 0 1 138 82"
            fill="none"
            stroke={riskMeta.stroke}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        </svg>

        <div className="absolute bottom-1 text-center">
          <span className="font-display text-3xl font-extrabold text-slate-900">
            {displayScore}
          </span>
          <span className="text-xs font-semibold text-slate-400"> / 100</span>
        </div>
      </div>

      {reasoning && (
        <p className="mt-3 text-center text-xs leading-relaxed text-slate-600">
          {reasoning}
        </p>
      )}
    </div>
  );
}

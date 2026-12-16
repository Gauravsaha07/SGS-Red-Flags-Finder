import { useMemo, useState } from "react";
import {
  Shield,
  Eye,
  EyeOff,
  Lock,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
  Image as ImageIcon,
  Gauge,
} from "lucide-react";
import { detectAndMaskSensitiveData } from "../../lib/maskSensitive";

export default function MaskingStep({
  extracted,
  language,
  usage,
  dontSave,
  onToggleDontSave,
  onBack,
  onConfirmAnalyze,
  loading = false,
}) {
  const [maskEnabled, setMaskEnabled] = useState(true);
  const [maskEmail, setMaskEmail] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const isImageMode = extracted.mode === "images";
  const quotaExhausted = usage && usage.remainingToday <= 0;

  const { maskedText, counts } = useMemo(() => {
    if (isImageMode) {
      return {
        maskedText: "",
        counts: { aadhaar: 0, pan: 0, phone: 0, email: 0, total: 0 },
      };
    }
    if (!maskEnabled) {
      return {
        maskedText: extracted.text,
        counts: { aadhaar: 0, pan: 0, phone: 0, email: 0, total: 0 },
      };
    }
    return detectAndMaskSensitiveData(extracted.text, {
      maskAadhaar: true,
      maskPan: true,
      maskPhone: true,
      maskEmail,
    });
  }, [extracted, isImageMode, maskEnabled, maskEmail]);

  const handleProceed = () => {
    if (isImageMode) {
      onConfirmAnalyze({ mode: "images", imageFiles: extracted.imageFiles });
    } else {
      onConfirmAnalyze({ mode: "text", text: maskedText });
    }
  };

  return (
    <div className="space-y-5 rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Shield className="h-3.5 w-3.5" />
            Step 2: Privacy &amp; Masking Review
          </span>
          <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
            {isImageMode
              ? `Ready to Analyze ${extracted.pageCount} Scanned Page(s)`
              : "Protect Personal Details Before AI Analysis"}
          </h3>
          <p className="mt-1 text-sm text-slate-600">{extracted.reason}</p>
        </div>

        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Change Document
        </button>
      </div>

      {/* Privacy Notice */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-xs leading-relaxed text-blue-950 sm:text-sm">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>
            <strong>Privacy Guarantee:</strong> PDF text extraction happens inside your
            browser. Only the{" "}
            {isImageMode ? "uploaded page images" : "reviewed text below"} will be sent
            to Google Gemini API for analysis.{" "}
            <strong>Original documents are NEVER stored</strong> on our server or
            database.
          </p>
        </div>
      </div>

      {isImageMode ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">
                  Auto-masking cannot be applied to photos or scanned page images
                </p>
                <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                  Because this document is an image / scanned PDF, DocuSaathi cannot
                  automatically blur Aadhaar, PAN, or phone numbers inside the picture.
                  If your photo contains sensitive IDs you don&apos;t want analyzed, crop
                  or hide them before uploading.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {extracted.imageFiles.map((file, idx) => (
              <div
                key={file.name + idx}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
              >
                <ImageIcon className="h-4 w-4 text-blue-600" />
                <span>
                  Page {idx + 1}: {file.name} ({Math.round(file.size / 1024)} KB)
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Masking Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={maskEnabled}
                  onChange={(e) => setMaskEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Auto-mask Aadhaar, PAN &amp; Phone</span>
              </label>

              <label
                className={`inline-flex cursor-pointer items-center gap-2 text-sm font-medium ${
                  maskEnabled ? "text-slate-700" : "text-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  disabled={!maskEnabled}
                  checked={maskEmail}
                  onChange={(e) => setMaskEmail(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Also mask Email IDs</span>
              </label>
            </div>

            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              {showPreview ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  Hide Text Preview
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  Show Masked Preview
                </>
              )}
            </button>
          </div>

          {/* Detection Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600">Masking summary:</span>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
              Aadhaar masked: {counts.aadhaar}
            </span>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
              PAN masked: {counts.pan}
            </span>
            <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
              Phone masked: {counts.phone}
            </span>
            {maskEmail && (
              <span className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700">
                Email masked: {counts.email}
              </span>
            )}
          </div>

          {/* Masked Text Preview */}
          {showPreview && (
            <div className="max-h-56 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-700">
              {maskedText}
            </div>
          )}
        </div>
      )}

      {/* Auto-save preference */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-slate-800 sm:text-sm">
            {dontSave
              ? "History auto-save is OFF for this document"
              : "Analysis summary & red flags will be auto-saved to your History"}
          </p>
          <p className="text-xs text-slate-500">
            Original document text/images are never saved either way.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={dontSave}
            onChange={(e) => onToggleDontSave(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span>Don&apos;t save to history</span>
        </label>
      </div>

      {/* Action Footer with Remaining Daily Quota */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
        <div className="space-y-1">
          <p className="text-xs text-slate-500">
            Selected output language:{" "}
            <span className="font-semibold text-slate-800 uppercase">{language}</span>
          </p>
          {usage && (
            <p
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                quotaExhausted ? "text-red-600" : "text-blue-700"
              }`}
            >
              <Gauge className="h-3.5 w-3.5" />
              {quotaExhausted ? (
                <span>
                  Daily limit reached (0 / {usage.dailyLimit} left). Resets{" "}
                  {usage.resetsInText}.
                </span>
              ) : (
                <span>
                  Remaining today: {usage.remainingToday} / {usage.dailyLimit} analyses
                </span>
              )}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={loading || quotaExhausted}
          onClick={handleProceed}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-700 hover:to-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" />
          <span>{loading ? "Analyzing..." : "Analyze for Red Flags"}</span>
        </button>
      </div>
    </div>
  );
}

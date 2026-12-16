import { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  ClipboardPaste,
  AlertCircle,
  X,
} from "lucide-react";

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_IMAGE_BYTES = 6 * 1024 * 1024; // 6 MB
const MAX_IMAGES = 8;

export default function UploadZone({
  config,
  onFilesSelected,
  onTextSubmitted,
  loading = false,
}) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [mode, setMode] = useState("upload"); // "upload" | "paste"
  const [pastedText, setPastedText] = useState("");
  const [error, setError] = useState("");
  const [selectedNames, setSelectedNames] = useState([]);

  const validateAndEmitFiles = (fileList) => {
    setError("");
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const first = files[0];
    const isPdf =
      first.type === "application/pdf" || first.name.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      if (files.length > 1) {
        setError("Please upload one PDF file at a time.");
        return;
      }
      if (first.size > MAX_PDF_BYTES) {
        setError("PDF file is too large (max 20 MB).");
        return;
      }
      setSelectedNames([first.name]);
      onFilesSelected([first]);
      return;
    }

    const validImages = files.filter((f) =>
      ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(f.type)
    );
    if (validImages.length !== files.length) {
      setError("Only PDF or JPG / PNG / WEBP images are supported.");
      return;
    }
    if (validImages.length > MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} page images allowed at once.`);
      return;
    }
    const oversized = validImages.find((f) => f.size > MAX_IMAGE_BYTES);
    if (oversized) {
      setError(`Image "${oversized.name}" exceeds 6 MB limit.`);
      return;
    }

    setSelectedNames(validImages.map((f) => f.name));
    onFilesSelected(validImages);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (loading) return;
    validateAndEmitFiles(e.dataTransfer.files);
  };

  const handlePasteSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (pastedText.trim().length < 40) {
      setError("Please paste at least 40 characters of the document text.");
      return;
    }
    onTextSubmitted(pastedText.trim());
  };

  return (
    <div className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
      {/* Mode Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("upload");
              setError("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              mode === "upload"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <UploadCloud className="h-4 w-4" />
            <span>Upload PDF / Photo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("paste");
              setError("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              mode === "paste"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <ClipboardPaste className="h-4 w-4" />
            <span>Paste Text</span>
          </button>
        </div>
      </div>

      {mode === "upload" ? (
        <div
          onDragEnter={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragActive(false);
          }}
          onDrop={handleDrop}
          onClick={() => !loading && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !loading) {
              inputRef.current?.click();
            }
          }}
          aria-label="Upload PDF or document images"
          className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all sm:p-12 ${
            dragActive
              ? "border-blue-500 bg-blue-50/80"
              : "border-blue-200 bg-gradient-to-b from-blue-50/30 to-white hover:border-blue-400 hover:bg-blue-50/40"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => validateAndEmitFiles(e.target.files)}
          />

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 transition group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white">
            <UploadCloud className="h-8 w-8" />
          </div>

          <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
            Drag &amp; drop your {config.shortName} here
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            or <span className="font-semibold text-blue-600 underline">browse files</span>{" "}
            from your phone or laptop
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
              <FileText className="h-3.5 w-3.5 text-blue-600" />
              PDF (text or scanned, max 20 MB)
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
              <ImageIcon className="h-3.5 w-3.5 text-blue-600" />
              Photos: JPG / PNG / WEBP (up to 8 pages)
            </span>
          </div>

          {selectedNames.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {selectedNames.map((name) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handlePasteSubmit} className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="paste-doc-text"
                className="text-sm font-semibold text-slate-800"
              >
                Paste {config.shortName} text
              </label>
              {pastedText && (
                <button
                  type="button"
                  onClick={() => setPastedText("")}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="paste-doc-text"
              rows={9}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={`Paste the clauses or full text of your ${config.shortName.toLowerCase()} here...`}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Next step lets you preview &amp; auto-mask Aadhaar, PAN, and phone numbers.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
            >
              Continue to Privacy Review →
            </button>
          </div>
        </form>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

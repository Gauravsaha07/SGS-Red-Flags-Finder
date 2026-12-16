import { Languages } from "lucide-react";

const LANGUAGES = [
  { id: "hinglish", label: "Hinglish", sub: "Simple Roman Hindi" },
  { id: "hindi", label: "हिंदी", sub: "Devanagari" },
  { id: "english", label: "English", sub: "Plain English" },
];

export default function LanguageSelector({ value, onChange, disabled = false }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <Languages className="h-4 w-4 text-blue-600" />
        <span>Output Language:</span>
      </div>
      <div
        className="inline-flex rounded-xl border border-blue-100 bg-blue-50/60 p-1"
        role="group"
        aria-label="Output language"
      >
        {LANGUAGES.map((lang) => {
          const active = value === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(lang.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 sm:text-sm ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-white hover:text-blue-700"
              }`}
              title={lang.sub}
            >
              {lang.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

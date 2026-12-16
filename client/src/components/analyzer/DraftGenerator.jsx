import { useState } from "react";
import {
  Mail,
  MessageCircle,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { generateDraftApi } from "../../lib/api";

const TONES = [
  { id: "polite", label: "Polite & Respectful" },
  { id: "friendly", label: "Friendly & Casual" },
  { id: "firm", label: "Firm & Professional" },
];

const CHANNELS = [
  { id: "email", label: "Email", icon: Mail },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
];

const NOTICE_PURPOSES = [
  { id: "clarification", label: "Ask Clarification / Breakdown" },
  { id: "request_time", label: "Request Time Extension" },
  { id: "dispute", label: "Dispute Unclear Charges" },
];

export default function DraftGenerator({
  documentType,
  counterpartLabel,
  language,
  summary,
  senderInfo = "",
  redFlags = [],
  selectedFlagIds = [],
  initialDrafts = [],
  onDraftGenerated,
}) {
  const [tone, setTone] = useState("polite");
  const [channel, setChannel] = useState("email");
  const [draftPurpose, setDraftPurpose] = useState("clarification");
  const [subject, setSubject] = useState(initialDrafts[0]?.subject || "");
  const [body, setBody] = useState(initialDrafts[0]?.body || "");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedFlags = redFlags.filter((f) => selectedFlagIds.includes(f.id));

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await generateDraftApi({
        documentType,
        language,
        tone,
        channel,
        draftPurpose: documentType === "notice" ? draftPurpose : "negotiate",
        redFlagIds: selectedFlagIds,
        selectedFlags,
        documentSummary: summary,
        senderInfo,
      });

      const draft = res.data;
      setSubject(draft.subject || "");
      setBody(draft.body || "");
      if (onDraftGenerated) {
        onDraftGenerated({
          ...draft,
          selectedFlagIds,
          createdAt: new Date().toISOString(),
        });
      }
      toast.success("Counter-draft generated!");
    } catch (err) {
      toast.error(err.message || "Could not generate draft.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    const fullText =
      channel === "email" && subject ? `Subject: ${subject}\n\n${body}` : body;
    if (!fullText.trim()) return;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      toast.success("Draft copied to clipboard!");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Failed to copy draft.");
    }
  };

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
    subject || "Document Review & Clarifications"
  )}&body=${encodeURIComponent(body || "")}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(body || "")}`;

  return (
    <div className="space-y-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="font-display text-lg font-bold text-slate-900">
            Counter-Draft Generator for {counterpartLabel}
          </h4>
          <p className="mt-1 text-sm text-slate-600">
            Addressing{" "}
            <span className="font-bold text-blue-700">
              {selectedFlags.length} selected red flag(s)
            </span>{" "}
            (you can check/uncheck flags in the Red Flags tab).
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 md:grid-cols-2">
        <div>
          <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
            1. Select Tone
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTone(t.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  tone === t.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
            2. Select Channel
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {CHANNELS.map((c) => {
              const Icon = c.icon;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChannel(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    channel === c.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {documentType === "notice" && (
          <div className="md:col-span-2">
            <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">
              3. Reply Purpose
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {NOTICE_PURPOSES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setDraftPurpose(p.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    draftPurpose === p.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleGenerate}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Drafting message...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>{body ? "Regenerate Draft" : "Generate Ready-to-Send Draft"}</span>
          </>
        )}
      </button>

      {/* Editable Output */}
      {body && (
        <div className="space-y-3 border-t border-slate-100 pt-4">
          {channel === "email" && (
            <div>
              <label
                htmlFor="draft-subject"
                className="mb-1 block text-xs font-bold text-slate-600 uppercase"
              >
                Email Subject
              </label>
              <input
                id="draft-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="draft-body"
              className="mb-1 block text-xs font-bold text-slate-600 uppercase"
            >
              Editable Message Body
            </label>
            <textarea
              id="draft-body"
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copied!" : "Copy Message"}</span>
            </button>

            {channel === "email" ? (
              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Mail className="h-4 w-4" />
                <span>Open in Gmail</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Open in WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BookmarkPlus,
  BookmarkCheck,
  Trash2,
  Printer,
  RotateCcw,
  AlertTriangle,
  FileText,
  Flag,
  Table2,
  FilePlus2,
  ListChecks,
  MessageSquareText,
} from "lucide-react";
import toast from "react-hot-toast";
import { saveReportApi, deleteReportApi } from "../../lib/api";
import ConfirmModal from "../common/ConfirmModal";
import DisclaimerBanner from "./DisclaimerBanner";
import LanguageSelector from "./LanguageSelector";
import RiskGauge from "./RiskGauge";
import RedFlagCard from "./RedFlagCard";
import KeyTermsTable from "./KeyTermsTable";
import MissingClausesList from "./MissingClausesList";
import DraftGenerator from "./DraftGenerator";
import { NoticeUrgencyBanner, NoticeActionPlan } from "./NoticeUrgencyAndPlan";

const TAB_ICONS = {
  summary: FileText,
  redFlags: Flag,
  keyTerms: Table2,
  missingClauses: FilePlus2,
  actionPlan: ListChecks,
  draft: MessageSquareText,
};

export default function ResultDashboard({
  config,
  result,
  language,
  onLanguageChange,
  onReset,
  isSavedView = false,
  initialSavedId = null,
  reportTitle = "",
  createdAt = "",
}) {
  const [activeTab, setActiveTab] = useState("summary");
  const [selectedFlagIds, setSelectedFlagIds] = useState(() =>
    (result?.redFlags || []).map((f) => f.id)
  );
  const [drafts, setDrafts] = useState(result?.drafts || []);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [savedId, setSavedId] = useState(
    isSavedView ? result?._id : initialSavedId
  );
  const [customTitle, setCustomTitle] = useState(
    reportTitle || `${config.shortName} Review — ${new Date().toLocaleDateString("en-IN")}`
  );

  useEffect(() => {
    setSelectedFlagIds((result?.redFlags || []).map((f) => f.id));
  }, [result]);

  useEffect(() => {
    if (!isSavedView) {
      setSavedId(initialSavedId);
    }
  }, [initialSavedId, isSavedView]);

  if (!result) return null;

  // Unsupported or unreadable document state
  if (result.isSupportedDocument === false) {
    return (
      <div className="space-y-5 rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
            Document Could Not Be Matched as {config.shortName}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {result.unsupportedReason ||
              "The uploaded file appears unreadable or does not match this document category."}
          </p>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Upload Another Document</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const toggleFlag = (id) => {
    setSelectedFlagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveReport = async () => {
    setSaving(true);
    try {
      const payload = {
        documentType: config.type,
        title: customTitle.trim() || `${config.shortName} Analysis`,
        language,
        summary: result.summary || result.plainExplanation || "",
        redFlags: result.redFlags || [],
        keyTerms: result.keyTerms || {},
        missingClauses: result.missingClauses || [],
        riskScore: Number(result.riskScore ?? result.depositRiskScore ?? 0),
        riskReasoning:
          result.riskReasoning || result.depositRiskReasoning || result.urgencyReason || "",
        actionPlan: result.actionPlan || [],
        deadlineInfo: result.deadlineInfo || {
          deadlineDate: result.deadlineDate || "",
          deadlineOriginalText: result.deadlineOriginalText || "",
          urgency: result.urgency || "",
          urgencyReason: result.urgencyReason || "",
          senderAndType: result.senderAndType || "",
          amountDemanded: result.amountDemanded || "",
          consequences: result.consequences || [],
          sectionsOrLawsMentioned: result.sectionsOrLawsMentioned || [],
        },
        drafts,
      };
      const res = await saveReportApi(payload);
      setSavedId(res.data._id);
      toast.success("Report saved to your History!");
    } catch (err) {
      toast.error(err.message || "Could not save report.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async () => {
    if (!savedId) return;
    setDeleting(true);
    try {
      await deleteReportApi(savedId);
      setSavedId(null);
      setConfirmDeleteOpen(false);
      toast.success("Report removed from your History.");
    } catch (err) {
      toast.error(err.message || "Could not delete report.");
    } finally {
      setDeleting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const redFlags = result.redFlags || [];
  const highCount = redFlags.filter((f) => f.severity === "high").length;

  return (
    <div className="space-y-6">
      {/* Print-only Header */}
      <div className="hidden border-b border-slate-200 pb-4 print:block">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              DocuSaathi — {config.name}
            </h1>
            <p className="text-xs text-slate-500">
              {customTitle} • Generated on{" "}
              {createdAt
                ? new Date(createdAt).toLocaleDateString("en-IN")
                : new Date().toLocaleDateString("en-IN")}
            </p>
          </div>
          <span className="text-xs font-bold text-blue-700">
            Language: {language.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          {!isSavedView && onLanguageChange && (
            <LanguageSelector value={language} onChange={onLanguageChange} />
          )}
          {isSavedView && (
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {reportTitle}
              </h2>
              <p className="text-xs text-slate-500">
                Saved on {new Date(createdAt).toLocaleString("en-IN")} •{" "}
                <span className="uppercase">{language}</span>
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isSavedView && !savedId && (
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              aria-label="Report title"
              placeholder="Report title..."
              className="w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none sm:w-56"
            />
          )}

          {!isSavedView &&
            (savedId ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                  <BookmarkCheck className="h-4 w-4" />
                  <span>Saved to History</span>
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                  title="Delete from History"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveReport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
              >
                <BookmarkPlus className="h-4 w-4" />
                <span>{saving ? "Saving..." : "Save Report"}</span>
              </button>
            ))}

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            <span>Print / PDF</span>
          </button>

          {!isSavedView && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>New Doc</span>
            </button>
          )}
        </div>
      </div>

      {/* Mandatory Disclaimer */}
      <DisclaimerBanner isNotice={config.type === "notice"} />

      {/* Notice Urgency Banner & Deadline Card */}
      {config.type === "notice" && <NoticeUrgencyBanner data={result} />}

      {/* Summary + Risk Gauge Hero */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="print-break-avoid flex flex-col justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-xs md:col-span-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                {config.shortName} Summary
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {redFlags.length} Red Flag(s) Found
                {highCount > 0 ? ` (${highCount} High)` : ""}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              {result.summary || result.plainExplanation}
            </p>
          </div>
        </div>

        <RiskGauge
          score={result.riskScore ?? result.depositRiskScore ?? 0}
          label={config.riskLabel}
          reasoning={
            result.riskReasoning || result.depositRiskReasoning || result.urgencyReason
          }
        />
      </div>

      {/* Tabs Navigation */}
      <div className="no-print flex gap-1.5 overflow-x-auto rounded-2xl border border-blue-100 bg-blue-50/50 p-1.5 sm:flex-wrap sm:overflow-visible">
        {config.tabs.map((tab) => {
          const Icon = TAB_ICONS[tab.id] || FileText;
          const isActive = activeTab === tab.id;
          let countBadge = null;
          if (tab.id === "redFlags") countBadge = redFlags.length;
          if (tab.id === "missingClauses")
            countBadge = (result.missingClauses || []).length;
          if (tab.id === "actionPlan") countBadge = (result.actionPlan || []).length;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {countBadge !== null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {countBadge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Interactive Tab Panel (Screen) */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="print:hidden"
      >
        {activeTab === "summary" && (
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 font-display text-lg font-bold text-slate-900">
                Top Red Flags Highlighted
              </h3>
              {redFlags.length > 0 ? (
                <div className="space-y-4">
                  {redFlags.slice(0, 3).map((flag) => (
                    <RedFlagCard
                      key={flag.id}
                      flag={flag}
                      selected={selectedFlagIds.includes(flag.id)}
                      onToggleSelect={toggleFlag}
                      selectable={!isSavedView}
                    />
                  ))}
                  {redFlags.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("redFlags")}
                      className="text-sm font-semibold text-blue-600 hover:underline"
                    >
                      View all {redFlags.length} red flags →
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-sm font-medium text-emerald-800">
                  No major red flags detected in this document. Still review the Key Terms
                  tab carefully.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "redFlags" && (
          <div className="space-y-4">
            {redFlags.length > 0 ? (
              redFlags.map((flag) => (
                <RedFlagCard
                  key={flag.id}
                  flag={flag}
                  selected={selectedFlagIds.includes(flag.id)}
                  onToggleSelect={toggleFlag}
                  selectable={!isSavedView}
                />
              ))
            ) : (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center text-sm font-medium text-emerald-800">
                No one-sided red flags were found in this document.
              </div>
            )}
          </div>
        )}

        {activeTab === "keyTerms" && (
          <KeyTermsTable
            keyTerms={result.keyTerms}
            keyTermLabels={config.keyTermLabels}
          />
        )}

        {activeTab === "missingClauses" && (
          <MissingClausesList missingClauses={result.missingClauses} />
        )}

        {activeTab === "actionPlan" && (
          <NoticeActionPlan
            actionPlan={result.actionPlan || []}
            consequences={
              result.consequences || result.deadlineInfo?.consequences || []
            }
            sectionsOrLawsMentioned={
              result.sectionsOrLawsMentioned ||
              result.deadlineInfo?.sectionsOrLawsMentioned ||
              []
            }
          />
        )}

        {activeTab === "draft" && (
          <DraftGenerator
            documentType={config.type}
            counterpartLabel={config.counterpartLabel}
            language={language}
            summary={result.summary || result.plainExplanation || ""}
            senderInfo={result.senderAndType || result.deadlineInfo?.senderAndType || ""}
            redFlags={redFlags}
            selectedFlagIds={selectedFlagIds}
            initialDrafts={drafts}
            onDraftGenerated={(newDraft) => setDrafts((prev) => [newDraft, ...prev])}
          />
        )}
      </motion.div>

      {/* Print-only Full Report Body */}
      <div className="hidden space-y-6 print:block">
        <section>
          <h3 className="mb-2 font-display text-base font-bold text-slate-900">
            Red Flags ({redFlags.length})
          </h3>
          <div className="space-y-3">
            {redFlags.map((flag) => (
              <RedFlagCard key={flag.id} flag={flag} selectable={false} />
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-2 font-display text-base font-bold text-slate-900">
            Key Terms
          </h3>
          <KeyTermsTable
            keyTerms={result.keyTerms}
            keyTermLabels={config.keyTermLabels}
          />
        </section>

        {config.type !== "notice" && result.missingClauses?.length > 0 && (
          <section>
            <h3 className="mb-2 font-display text-base font-bold text-slate-900">
              Missing Clauses
            </h3>
            <MissingClausesList missingClauses={result.missingClauses} />
          </section>
        )}

        {config.type === "notice" && result.actionPlan?.length > 0 && (
          <section>
            <NoticeActionPlan
              actionPlan={result.actionPlan}
              consequences={
                result.consequences || result.deadlineInfo?.consequences || []
              }
              sectionsOrLawsMentioned={
                result.sectionsOrLawsMentioned ||
                result.deadlineInfo?.sectionsOrLawsMentioned ||
                []
              }
            />
          </section>
        )}
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete Saved Report?"
        message="Are you sure you want to delete this auto-saved report from your History?"
        confirmLabel="Delete Report"
        danger
        loading={deleting}
        onConfirm={handleDeleteSaved}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}

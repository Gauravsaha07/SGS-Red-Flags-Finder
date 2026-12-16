import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, Lock, Gauge } from "lucide-react";
import toast from "react-hot-toast";
import { getClientDocConfig } from "../../config/documentTypes";
import { processUploadedFiles } from "../../lib/pdfExtract";
import { analyzeDocumentApi, saveReportApi } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import LanguageSelector from "./LanguageSelector";
import UploadZone from "./UploadZone";
import MaskingStep from "./MaskingStep";
import AnalysisProgress from "./AnalysisProgress";
import ResultDashboard from "./ResultDashboard";
import DisclaimerBanner from "./DisclaimerBanner";

export default function DocumentAnalyzer({ documentType }) {
  const config = getClientDocConfig(documentType);
  const { usage, setUsage, refreshUsage } = useAuth();

  const [language, setLanguage] = useState("hinglish");
  const [stage, setStage] = useState("upload"); // "upload" | "masking" | "analyzing" | "result"
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState(null);
  const [lastPayload, setLastPayload] = useState(null);
  const [result, setResult] = useState(null);
  const [dontSave, setDontSave] = useState(false);
  const [savedReportId, setSavedReportId] = useState(null);

  useEffect(() => {
    refreshUsage();
  }, [refreshUsage]);

  const handleFilesSelected = async (files) => {
    setExtracting(true);
    try {
      const processed = await processUploadedFiles(files);
      setExtracted(processed);
      setStage("masking");
      toast.success(processed.reason);
    } catch (err) {
      toast.error(err.message || "Could not read file.");
    } finally {
      setExtracting(false);
    }
  };

  const handleTextSubmitted = (text) => {
    setExtracted({
      mode: "text",
      text,
      imageFiles: [],
      pageCount: 1,
      reason: "Pasted text ready for personal-data masking review.",
    });
    setStage("masking");
  };

  const buildReportPayload = (analysisData, lang) => ({
    documentType: config.type,
    title: `${config.shortName} Review — ${new Date().toLocaleDateString("en-IN")}`,
    language: lang,
    summary: analysisData.summary || analysisData.plainExplanation || "",
    redFlags: analysisData.redFlags || [],
    keyTerms: analysisData.keyTerms || {},
    missingClauses: analysisData.missingClauses || [],
    riskScore: Number(analysisData.riskScore ?? analysisData.depositRiskScore ?? 0),
    riskReasoning:
      analysisData.riskReasoning ||
      analysisData.depositRiskReasoning ||
      analysisData.urgencyReason ||
      "",
    actionPlan: analysisData.actionPlan || [],
    deadlineInfo: analysisData.deadlineInfo || {
      deadlineDate: analysisData.deadlineDate || "",
      deadlineOriginalText: analysisData.deadlineOriginalText || "",
      urgency: analysisData.urgency || "",
      urgencyReason: analysisData.urgencyReason || "",
      senderAndType: analysisData.senderAndType || "",
      amountDemanded: analysisData.amountDemanded || "",
      consequences: analysisData.consequences || [],
      sectionsOrLawsMentioned: analysisData.sectionsOrLawsMentioned || [],
    },
    drafts: [],
  });

  const runAnalysis = async (payload, targetLanguage) => {
    setStage("analyzing");
    setLastPayload(payload);
    setSavedReportId(null);

    try {
      const res = await analyzeDocumentApi({
        type: documentType,
        language: targetLanguage,
        text: payload.mode === "text" ? payload.text : undefined,
        imageFiles: payload.mode === "images" ? payload.imageFiles : undefined,
      });

      const analysisData = res.data;
      if (res.usage) {
        setUsage(res.usage);
      } else {
        refreshUsage();
      }

      setResult(analysisData);
      setStage("result");

      if (analysisData?.isSupportedDocument !== false && !dontSave) {
        try {
          const savedRes = await saveReportApi(
            buildReportPayload(analysisData, targetLanguage)
          );
          setSavedReportId(savedRes.data._id);
          toast.success(
            res.cached
              ? "Loaded analysis & auto-saved to History!"
              : "Analysis complete & auto-saved to History!"
          );
        } catch {
          toast.success("Analysis complete! (Could not auto-save report)");
        }
      } else {
        toast.success(res.cached ? "Loaded analysis result!" : "Analysis complete!");
      }
    } catch (err) {
      toast.error(err.message || "Analysis failed. Please try again.");
      refreshUsage();
      setStage("masking");
    }
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (stage === "result" && lastPayload) {
      runAnalysis(lastPayload, newLang);
    }
  };

  const handleReset = () => {
    setExtracted(null);
    setLastPayload(null);
    setResult(null);
    setSavedReportId(null);
    setStage("upload");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Page Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="no-print mb-8 overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/90 via-white to-blue-50/50 p-6 shadow-xs sm:p-8"
      >
        <div className="grid items-center gap-6 md:grid-cols-5">
          <div className="space-y-4 md:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                {config.badge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-800">
                <Lock className="h-3 w-3 text-blue-600" />
                Zero Document Storage
              </span>
              {usage && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                    usage.remainingToday <= 0
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-blue-200 bg-white text-blue-800"
                  }`}
                >
                  <Gauge className="h-3 w-3" />
                  {usage.remainingToday} / {usage.dailyLimit} left today
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              {config.headline}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {config.subtitle}
            </p>

            {stage !== "result" && (
              <div className="pt-1">
                <LanguageSelector
                  value={language}
                  onChange={handleLanguageChange}
                  disabled={stage === "analyzing" || extracting}
                />
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <img
              src={config.bannerImage}
              alt={config.bannerAlt}
              className="mx-auto h-44 w-full max-w-[300px] object-contain sm:h-48"
            />
          </div>
        </div>
      </motion.section>

      {/* Main Stage */}
      {extracting ? (
        <div className="rounded-3xl border border-blue-100 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-semibold text-slate-700">
            Extracting document in your browser...
          </p>
        </div>
      ) : stage === "upload" ? (
        <div className="space-y-5">
          <DisclaimerBanner isNotice={documentType === "notice"} />
          <UploadZone
            config={config}
            onFilesSelected={handleFilesSelected}
            onTextSubmitted={handleTextSubmitted}
          />
          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Results auto-save to your History (toggleable)
            </span>
            <span>•</span>
            <span>Works with digital PDFs, scanned PDFs &amp; phone photos</span>
            <span>•</span>
            <span>Exact clause quotes shown beside every red flag</span>
          </div>
        </div>
      ) : stage === "masking" && extracted ? (
        <MaskingStep
          extracted={extracted}
          language={language}
          usage={usage}
          dontSave={dontSave}
          onToggleDontSave={setDontSave}
          onBack={handleReset}
          onConfirmAnalyze={(payload) => runAnalysis(payload, language)}
        />
      ) : stage === "analyzing" ? (
        <AnalysisProgress />
      ) : (
        <ResultDashboard
          config={config}
          result={result}
          language={language}
          onLanguageChange={handleLanguageChange}
          onReset={handleReset}
          initialSavedId={savedReportId}
          usage={usage}
        />
      )}
    </div>
  );
}

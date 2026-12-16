import { getDocumentConfig } from "../config/documentTypes/index.js";
import { AppError } from "../utils/AppError.js";
import { analysisCache } from "../utils/cache.js";
import { analyzeBodySchema, draftBodySchema } from "../utils/validators.js";
import {
  analyzeDocumentWithGemini,
  generateCounterDraftWithGemini,
} from "../services/gemini.service.js";
import { getUserUsage } from "../services/usage.service.js";

export async function analyzeDocument(req, res) {
  const { type } = req.params;
  const config = getDocumentConfig(type);
  if (!config) {
    throw new AppError("Invalid document type. Use rent, offer, or notice.", 400);
  }

  const { text, language } = analyzeBodySchema.parse(req.body || {});
  const files = Array.isArray(req.files) ? req.files : [];

  if ((!text || text.length < 30) && files.length === 0) {
    throw new AppError(
      "Please upload a readable PDF/image or paste at least 30 characters of document text.",
      400
    );
  }

  const cacheKey = analysisCache.buildKey({ type, language, text, files });
  const cached = analysisCache.get(cacheKey);
  if (cached) {
    return res.status(200).json({
      success: true,
      cached: true,
      data: cached,
      usage: getUserUsage(req.user._id),
    });
  }

  const result = await analyzeDocumentWithGemini({
    config,
    language,
    text,
    files,
  });

  analysisCache.set(cacheKey, result);

  res.status(200).json({
    success: true,
    cached: false,
    data: result,
    usage: getUserUsage(req.user._id),
  });
}

export async function generateDraft(req, res) {
  const payload = draftBodySchema.parse(req.body || {});
  const config = getDocumentConfig(payload.documentType);
  if (!config) {
    throw new AppError("Invalid document type.", 400);
  }

  let selectedFlags = payload.selectedFlags || [];
  if (payload.redFlagIds?.length > 0 && selectedFlags.length > 0) {
    const idSet = new Set(payload.redFlagIds);
    const filtered = selectedFlags.filter((f) => idSet.has(f.id));
    if (filtered.length > 0) {
      selectedFlags = filtered;
    }
  } else if (payload.redFlagIds?.length > 0 && selectedFlags.length === 0) {
    selectedFlags = payload.redFlagIds.map((id) => ({
      id,
      title: `Clause ${id}`,
    }));
  }

  const draft = await generateCounterDraftWithGemini({
    config,
    language: payload.language,
    tone: payload.tone,
    channel: payload.channel,
    draftPurpose: payload.draftPurpose,
    selectedFlags,
    documentSummary: payload.documentSummary,
    senderInfo: payload.senderInfo,
  });

  res.status(200).json({
    success: true,
    data: draft,
  });
}

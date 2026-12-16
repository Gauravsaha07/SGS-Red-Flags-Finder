import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z
    .string({ required_error: "Password is required" })
    .min(1, "Password is required"),
});

export const languageEnum = z.enum(["hinglish", "hindi", "english"]).default("hinglish");

export const analyzeBodySchema = z.object({
  text: z.string().trim().optional(),
  language: languageEnum.optional().default("hinglish"),
});

export const draftBodySchema = z.object({
  documentType: z.enum(["rent", "offer", "notice"]),
  language: languageEnum.optional().default("hinglish"),
  tone: z.enum(["polite", "firm", "friendly"]).default("polite"),
  channel: z.enum(["email", "whatsapp"]).default("email"),
  draftPurpose: z
    .enum(["negotiate", "clarification", "request_time", "dispute"])
    .optional(),
  redFlagIds: z.array(z.string()).default([]),
  selectedFlags: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        originalClause: z.string().optional(),
        simpleExplanation: z.string().optional(),
        suggestedSaferClause: z.string().optional(),
      })
    )
    .default([]),
  documentSummary: z.string().max(4000).optional().default(""),
  senderInfo: z.string().max(500).optional().default(""),
});

export const createReportSchema = z.object({
  documentType: z.enum(["rent", "offer", "notice"]),
  title: z.string().trim().min(2, "Title is required").max(140),
  language: languageEnum.optional().default("hinglish"),
  summary: z.string().min(1, "Summary is required"),
  redFlags: z.array(z.any()).default([]),
  keyTerms: z.any().default({}),
  missingClauses: z.array(z.any()).default([]),
  riskScore: z.number().min(0).max(100).default(0),
  riskReasoning: z.string().optional().default(""),
  actionPlan: z.array(z.any()).default([]),
  deadlineInfo: z.any().optional().default({}),
  drafts: z.array(z.any()).default([]),
});

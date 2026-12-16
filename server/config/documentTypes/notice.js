import { Type } from "@google/genai";
import { z } from "zod";
import { redFlagZod, redFlagResponseSchema } from "./sharedPromptRules.js";

const actionStepSchema = {
  type: Type.OBJECT,
  properties: {
    stepNumber: { type: Type.INTEGER },
    category: { type: Type.STRING, enum: ["do", "dont", "contact", "document"] },
    title: { type: Type.STRING },
    detail: { type: Type.STRING },
  },
  required: ["stepNumber", "category", "title", "detail"],
};

const noticeConfig = {
  type: "notice",
  docLabel: "Legal Notice, Bank Demand Notice, Recovery Letter, or Official Warning",
  counterpartRole: "bank / sender / advocate",
  domainRules: `Analyze this Indian legal notice, bank/NBFC recovery/loan/credit-card demand notice, cheque bounce notice, landlord legal notice, or official warning letter.
Extract:
- plainExplanation: Clear, calm explanation of what this notice is actually saying in plain language (is it an advocate's demand notice, a court summons, a bank reminder, or a statutory notice?).
- senderAndType: Who sent it and what type of notice it is (e.g., "XYZ Bank Recovery Dept - Loan Overdue Demand Notice" or "Advocate on behalf of Landlord").
- amountDemanded: Total amount demanded including principal, interest, or legal fees if stated, else "Document mein mention nahi hai".
- deadlineDate: If a specific calendar deadline or "within X days from receipt" can be reliably derived to an ISO date (YYYY-MM-DD) from dates explicitly in the notice, provide YYYY-MM-DD; otherwise return "" (never guess a date!).
- deadlineOriginalText: Exact verbatim phrase/sentence from the document that states the deadline or response window (e.g., "within 15 days from the receipt of this notice" or "on or before 30th November 2026"), or "Document mein mention nahi hai".
- consequences: List of consequences explicitly threatened or mentioned in the notice (e.g., civil suit, CIBIL reporting, Section 138 complaint, eviction).
- sectionsOrLawsMentioned: List of specific Acts, Sections, or Regulations cited in the notice (e.g., "Section 138 NI Act", "SARFAESI Act Sec 13(2)"), or empty array if none.
- urgency: "critical" | "high" | "medium" | "low" based on whether there is an imminent deadline, court/statutory step, or heavy financial threat.
- urgencyReason: 1-2 sentences explaining the urgency level calmly without causing panic.
- redFlags: Highlight threatening/intimidating/unusual wording, unclear or inflated penalty/legal charges, missing breakdown of dues, or suspicious/unverified claims (with exact originalClause quote).
- actionPlan: Ordered practical "ab kya karna hai" checklist (4-7 steps) covering:
  * "do": immediate verification / written response steps
  * "dont": what NOT to do (e.g. don't ignore a statutory notice, don't share OTPs/make cash payments without official receipt, don't panic-sign settlements)
  * "contact": who to contact (official bank grievance/nodal officer, qualified advocate, legal aid)
  * "document": documents/proofs to keep ready (loan statements, payment receipts, envelope with postmark date).
- riskScore: Integer 0-100 reflecting urgency/severity.`,

  responseSchema: {
    type: Type.OBJECT,
    properties: {
      isSupportedDocument: { type: Type.BOOLEAN },
      unsupportedReason: { type: Type.STRING },
      plainExplanation: { type: Type.STRING },
      senderAndType: { type: Type.STRING },
      amountDemanded: { type: Type.STRING },
      deadlineDate: { type: Type.STRING },
      deadlineOriginalText: { type: Type.STRING },
      consequences: { type: Type.ARRAY, items: { type: Type.STRING } },
      sectionsOrLawsMentioned: { type: Type.ARRAY, items: { type: Type.STRING } },
      urgency: { type: Type.STRING, enum: ["critical", "high", "medium", "low"] },
      urgencyReason: { type: Type.STRING },
      redFlags: { type: Type.ARRAY, items: redFlagResponseSchema },
      actionPlan: { type: Type.ARRAY, items: actionStepSchema },
      riskScore: { type: Type.INTEGER },
    },
    required: [
      "isSupportedDocument",
      "unsupportedReason",
      "plainExplanation",
      "senderAndType",
      "amountDemanded",
      "deadlineDate",
      "deadlineOriginalText",
      "consequences",
      "sectionsOrLawsMentioned",
      "urgency",
      "urgencyReason",
      "redFlags",
      "actionPlan",
      "riskScore",
    ],
  },

  zodSchema: z.object({
    isSupportedDocument: z.boolean(),
    unsupportedReason: z.string().default(""),
    plainExplanation: z.string(),
    senderAndType: z.string().default("Document mein mention nahi hai"),
    amountDemanded: z.string().default("Document mein mention nahi hai"),
    deadlineDate: z.string().default(""),
    deadlineOriginalText: z.string().default("Document mein mention nahi hai"),
    consequences: z.array(z.string()).default([]),
    sectionsOrLawsMentioned: z.array(z.string()).default([]),
    urgency: z.enum(["critical", "high", "medium", "low"]),
    urgencyReason: z.string(),
    redFlags: z.array(redFlagZod).default([]),
    actionPlan: z
      .array(
        z.object({
          stepNumber: z.number().int().positive(),
          category: z.enum(["do", "dont", "contact", "document"]).default("do"),
          title: z.string().min(1),
          detail: z.string().min(1),
        })
      )
      .default([]),
    riskScore: z.number().int().min(0).max(100),
  }),

  normalizeResult(parsed) {
    return {
      ...parsed,
      documentType: "notice",
      summary: parsed.plainExplanation,
      riskReasoning: parsed.urgencyReason,
      keyTerms: {
        senderAndType: parsed.senderAndType,
        amountDemanded: parsed.amountDemanded,
        deadlineDate: parsed.deadlineDate || "Document mein mention nahi hai",
        deadlineOriginalText: parsed.deadlineOriginalText,
        urgency: parsed.urgency.toUpperCase(),
        sectionsOrLawsMentioned:
          parsed.sectionsOrLawsMentioned.length > 0
            ? parsed.sectionsOrLawsMentioned.join(", ")
            : "Document mein mention nahi hai",
        consequences:
          parsed.consequences.length > 0
            ? parsed.consequences
            : ["Document mein mention nahi hai"],
      },
      deadlineInfo: {
        deadlineDate: parsed.deadlineDate || "",
        deadlineOriginalText: parsed.deadlineOriginalText || "",
        urgency: parsed.urgency,
        urgencyReason: parsed.urgencyReason || "",
        senderAndType: parsed.senderAndType || "",
        amountDemanded: parsed.amountDemanded || "",
        consequences: parsed.consequences || [],
        sectionsOrLawsMentioned: parsed.sectionsOrLawsMentioned || [],
      },
    };
  },
};

export default noticeConfig;

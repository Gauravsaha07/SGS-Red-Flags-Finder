import { Type } from "@google/genai";
import { z } from "zod";
import {
  redFlagZod,
  missingClauseZod,
  redFlagResponseSchema,
  missingClauseResponseSchema,
} from "./sharedPromptRules.js";

const offerConfig = {
  type: "offer",
  docLabel: "Job Offer Letter / Employment Agreement",
  counterpartRole: "HR / Talent Acquisition team",
  domainRules: `Analyze this Indian job offer letter, internship-to-PPO letter, or employment agreement for a fresher / graduate / young professional.
Extract:
- summary: Clear 3-5 sentence overview of the offer (role, compensation structure, key catches).
- redFlags: Identify one-sided or risky clauses such as: heavy service bond / liquidated damages / training cost recovery, hidden or vague CTC deductions (PF employer share, gratuity, insurance, variable pay counted inside CTC without clarity), harsh probation terms (instant termination without notice while employee must serve long notice), asymmetric or excessive notice period (e.g. 90 days notice or salary buyout), overly broad post-employment non-compete or moonlighting/IP clauses, relocation clawback clauses, ambiguous variable pay / performance bonus criteria, or unclear joining/background-verification conditions that allow unilateral revocation. Remember: never say "this is illegal"; say "commonly considered one-sided" and note enforceability varies by state and Indian contract/labour principles.
- keyTerms: Extract exact figures/terms for designation, ctcTotal, fixedVsVariable, inHandIfStated, probation, noticePeriod, bondAmountAndDuration, joiningDate, location, benefits.
- missingClauses: Important clarifications missing from the offer letter (e.g. exact monthly in-hand / fixed salary breakup, variable payout schedule, working hours / overtime or comp-off policy, probation confirmation criteria, relocation reimbursement terms).
- riskScore: Integer 0-100 representing overall contractual/financial risk for the candidate (higher = riskier).
- riskReasoning: 1-2 sentences explaining the score.`,

  responseSchema: {
    type: Type.OBJECT,
    properties: {
      isSupportedDocument: { type: Type.BOOLEAN },
      unsupportedReason: { type: Type.STRING },
      summary: { type: Type.STRING },
      redFlags: { type: Type.ARRAY, items: redFlagResponseSchema },
      keyTerms: {
        type: Type.OBJECT,
        properties: {
          designation: { type: Type.STRING },
          ctcTotal: { type: Type.STRING },
          fixedVsVariable: { type: Type.STRING },
          inHandIfStated: { type: Type.STRING },
          probation: { type: Type.STRING },
          noticePeriod: { type: Type.STRING },
          bondAmountAndDuration: { type: Type.STRING },
          joiningDate: { type: Type.STRING },
          location: { type: Type.STRING },
          benefits: { type: Type.STRING },
        },
        required: [
          "designation",
          "ctcTotal",
          "fixedVsVariable",
          "inHandIfStated",
          "probation",
          "noticePeriod",
          "bondAmountAndDuration",
          "joiningDate",
          "location",
          "benefits",
        ],
      },
      missingClauses: { type: Type.ARRAY, items: missingClauseResponseSchema },
      riskScore: { type: Type.INTEGER },
      riskReasoning: { type: Type.STRING },
    },
    required: [
      "isSupportedDocument",
      "unsupportedReason",
      "summary",
      "redFlags",
      "keyTerms",
      "missingClauses",
      "riskScore",
      "riskReasoning",
    ],
  },

  zodSchema: z.object({
    isSupportedDocument: z.boolean(),
    unsupportedReason: z.string().default(""),
    summary: z.string(),
    redFlags: z.array(redFlagZod).default([]),
    keyTerms: z.object({
      designation: z.string().default("Document mein mention nahi hai"),
      ctcTotal: z.string().default("Document mein mention nahi hai"),
      fixedVsVariable: z.string().default("Document mein mention nahi hai"),
      inHandIfStated: z.string().default("Document mein mention nahi hai"),
      probation: z.string().default("Document mein mention nahi hai"),
      noticePeriod: z.string().default("Document mein mention nahi hai"),
      bondAmountAndDuration: z.string().default("Document mein mention nahi hai"),
      joiningDate: z.string().default("Document mein mention nahi hai"),
      location: z.string().default("Document mein mention nahi hai"),
      benefits: z.string().default("Document mein mention nahi hai"),
    }),
    missingClauses: z.array(missingClauseZod).default([]),
    riskScore: z.number().int().min(0).max(100),
    riskReasoning: z.string(),
  }),

  normalizeResult(parsed) {
    return {
      ...parsed,
      documentType: "offer",
    };
  },
};

export default offerConfig;

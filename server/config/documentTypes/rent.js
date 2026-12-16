import { Type } from "@google/genai";
import { z } from "zod";
import {
  redFlagZod,
  missingClauseZod,
  redFlagResponseSchema,
  missingClauseResponseSchema,
} from "./sharedPromptRules.js";

const rentConfig = {
  type: "rent",
  docLabel: "Indian Rent / Leave & License Agreement",
  counterpartRole: "landlord / property owner",
  domainRules: `Analyze this Indian residential rent / leave-and-license agreement (11-month agreement, PG agreement, flat lease, etc.).
Extract:
- summary: Clear 3-5 sentence overview of the agreement for a student/bachelor tenant.
- redFlags: Identify one-sided or risky clauses such as: excessive security deposit (>2 months under Model Tenancy Act 2021 benchmark, noting state rules vary), no deposit refund timeline, one-sided lock-in period (tenant locked in but landlord can evict anytime), asymmetric notice periods, arbitrary deduction rules (blanket repainting/deep-cleaning charges regardless of wear and tear), landlord unlimited entry without notice, steep annual rent escalation (>10% or unspecified), shifting structural repairs to tenant, vague maintenance charges, or blanket forfeiture clauses.
- keyTerms: Extract exact figures/rules from the document for monthlyRent, securityDeposit, depositRefundTimeline, lockInPeriod, noticePeriod, maintenanceCharges, rentEscalation, deductionRules (list of specific deduction rules mentioned, or ["Document mein mention nahi hai"]), repairsResponsibility, policeVerification, agreementDuration, stampDuty.
- missingClauses: Important protections missing from this agreement (e.g. deposit refund timeline, normal wear-and-tear exemption, prior notice before landlord visit, itemized deduction receipt, exit inspection checklist).
- depositRiskScore: Integer 0-100 estimating risk to the tenant's security deposit and peace of mind (higher = riskier).
- depositRiskReasoning: 1-2 sentences explaining the score based strictly on clauses found or missing.`,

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
          monthlyRent: { type: Type.STRING },
          securityDeposit: { type: Type.STRING },
          depositRefundTimeline: { type: Type.STRING },
          lockInPeriod: { type: Type.STRING },
          noticePeriod: { type: Type.STRING },
          maintenanceCharges: { type: Type.STRING },
          rentEscalation: { type: Type.STRING },
          deductionRules: { type: Type.ARRAY, items: { type: Type.STRING } },
          repairsResponsibility: { type: Type.STRING },
          policeVerification: { type: Type.STRING },
          agreementDuration: { type: Type.STRING },
          stampDuty: { type: Type.STRING },
        },
        required: [
          "monthlyRent",
          "securityDeposit",
          "depositRefundTimeline",
          "lockInPeriod",
          "noticePeriod",
          "maintenanceCharges",
          "rentEscalation",
          "deductionRules",
          "repairsResponsibility",
          "policeVerification",
          "agreementDuration",
          "stampDuty",
        ],
      },
      missingClauses: { type: Type.ARRAY, items: missingClauseResponseSchema },
      depositRiskScore: { type: Type.INTEGER },
      depositRiskReasoning: { type: Type.STRING },
    },
    required: [
      "isSupportedDocument",
      "unsupportedReason",
      "summary",
      "redFlags",
      "keyTerms",
      "missingClauses",
      "depositRiskScore",
      "depositRiskReasoning",
    ],
  },

  zodSchema: z.object({
    isSupportedDocument: z.boolean(),
    unsupportedReason: z.string().default(""),
    summary: z.string(),
    redFlags: z.array(redFlagZod).default([]),
    keyTerms: z.object({
      monthlyRent: z.string().default("Document mein mention nahi hai"),
      securityDeposit: z.string().default("Document mein mention nahi hai"),
      depositRefundTimeline: z.string().default("Document mein mention nahi hai"),
      lockInPeriod: z.string().default("Document mein mention nahi hai"),
      noticePeriod: z.string().default("Document mein mention nahi hai"),
      maintenanceCharges: z.string().default("Document mein mention nahi hai"),
      rentEscalation: z.string().default("Document mein mention nahi hai"),
      deductionRules: z.array(z.string()).default(["Document mein mention nahi hai"]),
      repairsResponsibility: z.string().default("Document mein mention nahi hai"),
      policeVerification: z.string().default("Document mein mention nahi hai"),
      agreementDuration: z.string().default("Document mein mention nahi hai"),
      stampDuty: z.string().default("Document mein mention nahi hai"),
    }),
    missingClauses: z.array(missingClauseZod).default([]),
    depositRiskScore: z.number().int().min(0).max(100),
    depositRiskReasoning: z.string(),
  }),

  normalizeResult(parsed) {
    return {
      ...parsed,
      documentType: "rent",
      riskScore: parsed.depositRiskScore,
      riskReasoning: parsed.depositRiskReasoning,
    };
  },
};

export default rentConfig;

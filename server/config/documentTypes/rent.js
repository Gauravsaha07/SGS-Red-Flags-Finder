import { Type } from "@google/genai";
import { z } from "zod";
import {
  redFlagZod,
  missingClauseZod,
  redFlagResponseSchema,
  missingClauseResponseSchema,
} from "./sharedPromptRules.js";

const RENT_CHECKLIST = [
  "1. Deposit amount and refund timeline (excessive deposit >2 months per Model Tenancy Act 2021 benchmark noting state laws vary, or missing/delayed refund deadline)",
  "2. Deduction rules (blanket painting/deep-cleaning charges, arbitrary fees regardless of normal wear and tear)",
  "3. Lock-in period and exit penalty (one-sided lock-in or 100% deposit forfeiture)",
  "4. Notice period (excessive length or asymmetric notice between landlord and tenant)",
  "5. Rent escalation (steep >10% annual hike or vague discretionary increase)",
  "6. Maintenance and repair responsibility (shifting structural/plumbing/major repairs to tenant or vague society charges)",
  "7. Landlord entry rights (entry/inspection anytime without advance notice or consent)",
  "8. Eviction terms (summary eviction, immediate lockouts, or short eviction windows)",
  "9. Subletting and guest restrictions (unreasonable bans on visitors/family or sharing)",
  "10. Utilities (electricity, water, Wi-Fi, gas billing clarity or inflated fixed charges)",
  "11. Police verification (who handles it and unreasonable extra charges)",
  "12. Stamp duty and registration (unfair cost shifting or unregistered long-term lease risks)",
  "13. Unilateral change of terms (landlord changing rules/charges mid-term without consent)",
  "14. Dispute resolution (one-sided arbitration or inconvenient jurisdiction)",
].join("\n");

const rentConfig = {
  type: "rent",
  docLabel: "Indian Rent / Leave & License Agreement",
  counterpartRole: "landlord / property owner",
  checklistText: RENT_CHECKLIST,
  domainRules: `Analyze this Indian residential rent / leave-and-license agreement (11-month agreement, PG agreement, flat lease, etc.).

MANDATORY EXHAUSTIVE CHECKLIST (check EVERY item one by one; create a SEPARATE redFlag for each item present that is one-sided/risky/vague, and put absent important protections in missingClauses):
${RENT_CHECKLIST}

Extract:
- summary: Clear 3-5 sentence overview of the agreement for a student/bachelor tenant.
- redFlags: Every distinct risky/one-sided clause found across the checklist above, ordered by severity (high, medium, low). Do NOT merge two different checklist categories into one flag. Every flag must have an exact full-sentence verbatim quote (` + "`originalClause`" + `), a formal ready-to-paste English legal replacement (` + "`suggestedSaferClause`" + `), and a one-line simple explanation (` + "`suggestedSaferClauseSimple`" + `).
- keyTerms: Extract exact figures/rules from the document for monthlyRent, securityDeposit, depositRefundTimeline, lockInPeriod, noticePeriod, maintenanceCharges, rentEscalation, deductionRules (list of specific deduction rules mentioned, or ["Document mein mention nahi hai"]), repairsResponsibility, policeVerification, agreementDuration, stampDuty.
- missingClauses: Important protections absent from this agreement (e.g., deposit refund timeline, normal wear-and-tear exemption, prior notice before landlord visit, itemized deduction receipt, exit inspection checklist).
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

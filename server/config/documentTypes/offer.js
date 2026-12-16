import { Type } from "@google/genai";
import { z } from "zod";
import {
  redFlagZod,
  missingClauseZod,
  redFlagResponseSchema,
  missingClauseResponseSchema,
} from "./sharedPromptRules.js";

const OFFER_CHECKLIST = [
  "1. Service bond and liquidated damages (multi-year lock-in, heavy penalty amounts)",
  "2. Training cost recovery (unverified/inflated training reimbursement demands)",
  "3. Notice period and whether it is asymmetric (e.g., 60-90 days for employee vs immediate/short notice for company)",
  "4. Penalty for not serving notice (salary forfeiture, multiple-months CTC buyout)",
  "5. Probation length, unilateral extension, and instant termination terms",
  "6. Probation leave rights (no paid/sick leave or salary cuts during probation)",
  "7. Variable pay guarantee / purely discretionary performance bonus",
  "8. In-hand salary clarity and hidden CTC deductions (employer PF, gratuity, insurance inside CTC)",
  "9. Late-mark or discretionary salary deductions",
  "10. Salary payment delays (e.g., delayed 30-45+ days or held until client billing)",
  "11. Joining bonus clawback (full 100% repayment even after partial tenure)",
  "12. Retention of original documents / academic certificates / marksheets",
  "13. Non-compete and non-solicit restrictions (overbroad duration, geography, or industry ban)",
  "14. Intellectual property over personal, open-source, or off-hours work",
  "15. Working hours, unpaid overtime, and mandatory weekend/holiday work",
  "16. Leave policy and punitive absence deductions (e.g., 2x-3x day salary cut per absent day)",
  "17. Relocation / transfer terms (forced transfer anywhere in India or abroad without notice/support)",
  "18. Unilateral change of terms, compensation, or role by the company without consent",
  "19. Dispute resolution / arbitration terms (company-appointed sole arbitrator or distant court jurisdiction)",
  "20. Acceptance deadline pressure (e.g., 24-48 hour exploding offer)",
  "21. Benefits vagueness (unclear PF, medical insurance coverage, or gratuity eligibility)",
].join("\n");

const offerConfig = {
  type: "offer",
  docLabel: "Job Offer Letter / Employment Agreement",
  counterpartRole: "HR / Talent Acquisition team",
  checklistText: OFFER_CHECKLIST,
  domainRules: `Analyze this Indian job offer letter, internship-to-PPO letter, or employment agreement for a fresher / graduate / young professional.

MANDATORY EXHAUSTIVE CHECKLIST (check EVERY item one by one; create a SEPARATE redFlag for each item present that is one-sided/risky/vague, and put absent important protections in missingClauses):
${OFFER_CHECKLIST}

Extract:
- summary: Clear 3-5 sentence overview of the offer (role, compensation structure, key catches).
- redFlags: Every distinct risky/one-sided clause found across the checklist above, ordered by severity (high, medium, low). Do NOT merge two different checklist categories into one flag. Every flag must have an exact full-sentence verbatim quote (` + "`originalClause`" + `), a formal ready-to-paste English legal replacement (` + "`suggestedSaferClause`" + `), and a one-line simple explanation (` + "`suggestedSaferClauseSimple`" + `).
- keyTerms: Extract exact figures/terms for designation, ctcTotal, fixedVsVariable, inHandIfStated, probation, noticePeriod, bondAmountAndDuration, joiningDate, location, benefits.
- missingClauses: Important clarifications or protections absent from this offer letter (e.g., missing in-hand monthly salary breakup, variable payout timeline, overtime/comp-off rules, relocation assistance, etc.).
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

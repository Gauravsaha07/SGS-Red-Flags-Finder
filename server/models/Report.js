import mongoose from "mongoose";

const redFlagSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    severity: { type: String, enum: ["high", "medium", "low"], required: true },
    originalClause: { type: String, required: true },
    simpleExplanation: { type: String, required: true },
    whyItMatters: { type: String, required: true },
    suggestedSaferClause: { type: String, required: true },
  },
  { _id: false }
);

const missingClauseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    whyImportant: { type: String, required: true },
    suggestedClause: { type: String, required: true },
  },
  { _id: false }
);

const actionStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number },
    category: { type: String, enum: ["do", "dont", "contact", "document"], default: "do" },
    title: { type: String, required: true },
    detail: { type: String, required: true },
  },
  { _id: false }
);

const draftSchema = new mongoose.Schema(
  {
    tone: { type: String, enum: ["polite", "firm", "friendly"], required: true },
    channel: { type: String, enum: ["email", "whatsapp"], required: true },
    language: { type: String, enum: ["hinglish", "hindi", "english"], default: "hinglish" },
    subject: { type: String },
    body: { type: String, required: true },
    selectedFlagIds: [{ type: String }],
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    documentType: {
      type: String,
      enum: ["rent", "offer", "notice"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    language: {
      type: String,
      enum: ["hinglish", "hindi", "english"],
      default: "hinglish",
    },
    summary: {
      type: String,
      required: true,
    },
    redFlags: {
      type: [redFlagSchema],
      default: [],
    },
    keyTerms: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    missingClauses: {
      type: [missingClauseSchema],
      default: [],
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    riskReasoning: {
      type: String,
      default: "",
    },
    actionPlan: {
      type: [actionStepSchema],
      default: [],
    },
    deadlineInfo: {
      deadlineDate: { type: String, default: "" },
      deadlineOriginalText: { type: String, default: "" },
      urgency: { type: String, enum: ["critical", "high", "low", "medium", ""], default: "" },
      urgencyReason: { type: String, default: "" },
      senderAndType: { type: String, default: "" },
      amountDemanded: { type: String, default: "" },
      consequences: { type: [String], default: [] },
      sectionsOrLawsMentioned: { type: [String], default: [] },
    },
    drafts: {
      type: [draftSchema],
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

reportSchema.index({ userId: 1, documentType: 1, createdAt: -1 });

const Report = mongoose.model("Report", reportSchema);
export default Report;

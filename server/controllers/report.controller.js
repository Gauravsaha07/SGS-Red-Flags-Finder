import Report from "../models/Report.js";
import { AppError } from "../utils/AppError.js";
import { createReportSchema } from "../utils/validators.js";
import { SUPPORTED_TYPES } from "../config/documentTypes/index.js";

export async function createReport(req, res) {
  const data = createReportSchema.parse(req.body);

  const report = await Report.create({
    ...data,
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: report,
  });
}

export async function getReports(req, res) {
  const filter = { userId: req.user._id };
  const { type } = req.query;

  if (type && type !== "all") {
    if (!SUPPORTED_TYPES.includes(type)) {
      throw new AppError("Invalid document type filter.", 400);
    }
    filter.documentType = type;
  }

  const reports = await Report.find(filter).sort({ createdAt: -1 }).lean();

  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports,
  });
}

export async function getReportById(req, res) {
  const report = await Report.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).lean();

  if (!report) {
    throw new AppError("Saved report not found.", 404);
  }

  res.status(200).json({
    success: true,
    data: report,
  });
}

export async function deleteReport(req, res) {
  const report = await Report.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!report) {
    throw new AppError("Saved report not found.", 404);
  }

  res.status(200).json({
    success: true,
    message: "Report deleted successfully.",
  });
}

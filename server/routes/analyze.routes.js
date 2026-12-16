import { Router } from "express";
import { analyzeDocument, generateDraft } from "../controllers/analyze.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { uploadImages } from "../middleware/upload.middleware.js";
import {
  analyzeBurstLimiter,
  analyzeDailyLimiter,
  draftLimiter,
} from "../middleware/rateLimiter.middleware.js";
import { getUserUsage } from "../services/usage.service.js";

const router = Router();

router.get("/usage", protect, (req, res) => {
  res.status(200).json({
    success: true,
    data: getUserUsage(req.user._id),
  });
});

router.post(
  "/analyze/:type",
  protect,
  analyzeBurstLimiter,
  analyzeDailyLimiter,
  uploadImages.array("images", 8),
  analyzeDocument
);

router.post("/draft", protect, draftLimiter, generateDraft);

export default router;

import { Router } from "express";
import {
  createReport,
  getReports,
  getReportById,
  deleteReport,
} from "../controllers/report.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.route("/").get(getReports).post(createReport);
router.route("/:id").get(getReportById).delete(deleteReport);

export default router;

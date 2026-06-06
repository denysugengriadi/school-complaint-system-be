import express from "express";
import {
  createReportHandler,
  getReportsHandler,
  getReportByIdHandler,
  updateReportStatusHandler,
  deleteReportHandler,
} from "../controllers/report.controller.js";
import { authMiddleware } from "../middlewares/auth.js";
import { uploadMiddleware } from "../utils/upload.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", uploadMiddleware.single("image"), createReportHandler);
router.get("/", getReportsHandler);
router.get("/:id", getReportByIdHandler);
router.patch("/:id/status", uploadMiddleware.single("adminImage"), updateReportStatusHandler);
router.delete("/:id", deleteReportHandler);

export default router;

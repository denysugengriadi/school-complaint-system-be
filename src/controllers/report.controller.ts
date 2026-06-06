import type { Request, Response } from "express";
import path from "path";
import {
  createReport,
  getReports,
  getReportById,
  updateReportStatus,
  deleteReport,
} from "../services/report.service.js";
import { sendSuccess, sendError } from "../utils/response.js";
import type { ICreateReport, IUpdateReportStatus, IAuthenticatedReportRequest } from "../types/report.types.js";

export const createReportHandler = async (
  req: IAuthenticatedReportRequest & Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      sendError(res, 401, "User not authenticated");
      return;
    }

    const { title, description, type } = req.body;

    if (!title || !description || !type) {
      sendError(res, 400, "Title, description, and type are required");
      return;
    }

    let imagePath: string | null = null;
    if (req.file) {
      const filename = (req.file as Express.Multer.File).filename || path.basename((req.file as Express.Multer.File).path as string);
      imagePath = `uploads/${filename}`;
    }

    const reportData: ICreateReport = {
      title,
      description,
      type,
    };

    const report = await createReport(userId, reportData, imagePath);

    sendSuccess(res, 201, "Report created successfully", report);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create report";
    sendError(res, 400, message);
  }
};

export const getReportsHandler = async (
  req: IAuthenticatedReportRequest & Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;

    if (!userId || !userRole) {
      sendError(res, 401, "User not authenticated");
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || undefined;
    const status = (req.query.status as string) || undefined;
    const startDate = (req.query.startDate as string) || undefined;
    const endDate = (req.query.endDate as string) || undefined;

    if (page < 1 || limit < 1) {
      sendError(res, 400, "Page and limit must be positive numbers");
      return;
    }

    const query: Record<string, string> = {};
    if (search) query.search = search;
    if (status) query.status = status;
    if (startDate) query.startDate = startDate;
    if (endDate) query.endDate = endDate;

    const result = await getReports(userId, userRole, page, limit, query);

    sendSuccess(res, 200, "Reports retrieved successfully", result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to retrieve reports";
    sendError(res, 400, message);
  }
};

export const getReportByIdHandler = async (
  req: IAuthenticatedReportRequest & Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;
    const reportId = parseInt(req.params.id as string);

    if (!userId || !userRole) {
      sendError(res, 401, "User not authenticated");
      return;
    }

    if (isNaN(reportId)) {
      sendError(res, 400, "Invalid report ID");
      return;
    }

    const report = await getReportById(reportId, userId, userRole);

    sendSuccess(res, 200, "Report retrieved successfully", report);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to retrieve report";
    if (message === "Unauthorized to view this report") {
      sendError(res, 403, message);
    } else if (message === "Report not found") {
      sendError(res, 404, message);
    } else {
      sendError(res, 400, message);
    }
  }
};

export const updateReportStatusHandler = async (
  req: IAuthenticatedReportRequest & Request,
  res: Response
): Promise<void> => {
  try {
    const userRole = req.user?.role;
    const adminId = req.user?.id;
    const reportId = parseInt(req.params.id as string);
    const { status, adminFeedback } = req.body as IUpdateReportStatus;

    if (!adminId || !userRole) {
      sendError(res, 401, "User not authenticated");
      return;
    }

    if (userRole !== "ADMIN") {
      sendError(res, 403, "Only admin can update report status");
      return;
    }

    if (isNaN(reportId)) {
      sendError(res, 400, "Invalid report ID");
      return;
    }

    if (!status) {
      sendError(res, 400, "Status is required");
      return;
    }

    let adminImagePath: string | null = null;
    if (req.file) {
      const filename = (req.file as Express.Multer.File).filename || path.basename((req.file as Express.Multer.File).path as string);
      adminImagePath = `uploads/${filename}`;
    }

    const updatedReport = await updateReportStatus(
      reportId,
      { status, adminFeedback },
      adminId,
      adminImagePath
    );

    sendSuccess(res, 200, "Report status updated successfully", updatedReport);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update report status";
    if (message === "Report not found") {
      sendError(res, 404, message);
    } else if (message.startsWith("Status must be")) {
      sendError(res, 400, message);
    } else {
      sendError(res, 400, message);
    }
  }
};

export const deleteReportHandler = async (
  req: IAuthenticatedReportRequest & Request,
  res: Response
): Promise<void> => {
  try {
    const userRole = req.user?.role;
    const reportId = parseInt(req.params.id as string);

    if (!userRole) {
      sendError(res, 401, "User not authenticated");
      return;
    }

    if (userRole !== "ADMIN") {
      sendError(res, 403, "Only admin can delete reports");
      return;
    }

    if (isNaN(reportId)) {
      sendError(res, 400, "Invalid report ID");
      return;
    }

    const deletedReport = await deleteReport(reportId);

    sendSuccess(res, 200, "Report deleted successfully", deletedReport);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete report";
    if (message === "Report not found") {
      sendError(res, 404, message);
    } else if (message === "Report already deleted") {
      sendError(res, 400, message);
    } else {
      sendError(res, 400, message);
    }
  }
};

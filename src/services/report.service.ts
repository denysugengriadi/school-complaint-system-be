import prisma from "../lib/prisma.js";
import type { ICreateReport, IUpdateReportStatus, ReportStatus, IReportResponse } from "../types/report.types.js";

export const createReport = async (
  userId: number,
  data: ICreateReport,
  imagePath: string | null
): Promise<IReportResponse> => {
  try {
    const report = await prisma.report.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        image: imagePath,
        userId: userId,
        status: "PENDING",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return report as IReportResponse;
  } catch (error) {
    throw error;
  }
};

export const getReports = async (
  userId: number,
  userRole: string,
  page: number = 1,
  limit: number = 10,
  query?: {
    search?: string | undefined;
    status?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
  }
) => {
  try {
    const skip = (page - 1) * limit;

    const whereCondition: any =
      userRole === "ADMIN"
        ? { deletedAt: null }
        : {
            userId: userId,
            deletedAt: null,
          };

    if (query?.status) {
      whereCondition.status = query.status;
    }

    if (query?.search) {
      whereCondition.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const createdAtFilter: any = {};
    if (query?.startDate) {
      const start = new Date(query.startDate);
      if (!Number.isNaN(start.getTime())) {
        createdAtFilter.gte = start;
      }
    }
    if (query?.endDate) {
      const end = new Date(query.endDate);
      if (!Number.isNaN(end.getTime())) {
        createdAtFilter.lte = new Date(end.getTime() + 86399999);
      }
    }
    if (Object.keys(createdAtFilter).length > 0) {
      whereCondition.createdAt = createdAtFilter;
    }

    const reports = await prisma.report.findMany({
      where: whereCondition,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });

    const total = await prisma.report.count({
      where: whereCondition,
    });

    return {
      data: reports as IReportResponse[],
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getReportById = async (reportId: number, userId: number, userRole: string): Promise<IReportResponse> => {
  try {
    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!report) {
      throw new Error("Report not found");
    }

    if (userRole !== "ADMIN" && report.userId !== userId) {
      throw new Error("Unauthorized to view this report");
    }

    if (report.deletedAt !== null && userRole !== "ADMIN") {
      throw new Error("Report not found");
    }

    return report as IReportResponse;
  } catch (error) {
    throw error;
  }
};

export const updateReportStatus = async (
  reportId: number,
  data: IUpdateReportStatus,
  adminId: number,
  adminImagePath: string | null = null
): Promise<IReportResponse> => {
  try {
    const validStatuses: ReportStatus[] = ["PENDING", "IN_PROGRESS", "COMPLETED"];
    if (!validStatuses.includes(data.status)) {
      throw new Error(`Status must be one of: ${validStatuses.join(", ")}`);
    }

    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new Error("Report not found");
    }

    if (report.deletedAt !== null) {
      throw new Error("Cannot update a deleted report");
    }

    const updateData: Record<string, any> = {
      status: data.status,
      updatedBy: adminId,
      updatedAt: new Date(),
    };

    if (typeof data.adminFeedback !== "undefined" && data.adminFeedback !== null) {
      updateData.adminFeedback = data.adminFeedback;
    }

    if (adminImagePath) {
      updateData.adminImage = adminImagePath;
    }

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return updatedReport as unknown as IReportResponse;
  } catch (error) {
    throw error;
  }
};

export const deleteReport = async (reportId: number): Promise<IReportResponse> => {
  try {
    const report = await prisma.report.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      throw new Error("Report not found");
    }

    if (report.deletedAt !== null) {
      throw new Error("Report already deleted");
    }

    const deletedReport = await prisma.report.update({
      where: { id: reportId },
      data: {
        deletedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return deletedReport as IReportResponse;
  } catch (error) {
    throw error;
  }
};

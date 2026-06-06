export type ReportStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface ICreateReport {
  title: string;
  description: string;
  type: string;
  image?: Express.Multer.File;
}

export interface IReportResponse {
  id: number;
  title: string;
  description: string;
  image: string | null;
  adminFeedback?: string | null;
  adminImage?: string | null;
  type: string;
  status: ReportStatus;
  userId: number;
  user: {
    id: number;
    name: string;
    email: string;
  };
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface IUpdateReportStatus {
  status: ReportStatus;
  adminFeedback?: string | undefined;
}

export interface IAuthenticatedReportRequest {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

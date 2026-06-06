import type { Response } from "express";

export interface IAPIResponse<T = null> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  errors?: string[];
}

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
): Response => {
  return res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data: data ?? null,
  } as IAPIResponse<T>);
};

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  errors?: string[]
): Response => {
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: errors ?? null,
  } as IAPIResponse);
};

import type { Request, Response, NextFunction } from "express";
import { verifyToken, extractTokenFromHeader } from "../lib/jwt.js";
import { sendError } from "../utils/response.js";
import type { IAuthenticatedRequest, IJWTPayload } from "../types/auth.types.js";

export const authMiddleware = (
  req: IAuthenticatedRequest & Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      sendError(res, 401, "Authorization header missing");
      return;
    }

    const token = extractTokenFromHeader(authHeader);
    const payload = verifyToken(token);

    // Attach user info ke request
    req.user = payload;
    next();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Token verification failed";
    sendError(res, 401, message);
  }
};

/**
 * Middleware untuk memverifikasi role tertentu
 * Gunakan setelah authMiddleware
 */
export const roleMiddleware = (allowedRoles: string[]) => {
  return (
    req: IAuthenticatedRequest & Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      sendError(res, 401, "User not authenticated");
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      sendError(res, 403, "Access forbidden: insufficient permissions");
      return;
    }

    next();
  };
};

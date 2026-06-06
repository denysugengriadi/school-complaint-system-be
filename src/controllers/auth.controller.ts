import type { Request, Response } from "express";

import { registerUser, loginUser, getUserProfile } from "../services/auth.service.js";
import { sendSuccess, sendError } from "../utils/response.js";
import type { IAuthenticatedRequest, IUserLogin, IUserRegister } from "../types/auth.types.js";

export const registerHandler = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 400, "Name, email, and password are required");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return sendError(res, 400, "Invalid email format");
    }

    const userData: IUserRegister = { name, email, password };
    if (role !== undefined) {
      userData.role = role;
    }

    const result = await registerUser(userData);

    return sendSuccess(res, 201, "User registered successfully", result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";
    return sendError(res, 400, message);
  }
};

export const loginHandler = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as IUserLogin;

    if (!email || !password) {
      return sendError(res, 400, "Email and password are required");
    }

    const result = await loginUser({ email, password });

    return sendSuccess(res, 200, "Login successful", result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return sendError(res, 401, message);
  }
};

export const getMeHandler = async (
  req: IAuthenticatedRequest & Request,
  res: Response
) => {
  try {
    if (!req.user) {
      return sendError(res, 401, "User not authenticated");
    }

    const user = await getUserProfile(req.user.id);

    return sendSuccess(res, 200, "Profile retrieved successfully", user);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to get profile";
    return sendError(res, 400, message);
  }
};

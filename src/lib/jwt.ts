import jwt from "jsonwebtoken";
import type { IJWTPayload } from "../types/auth.types.js";

const JWT_SECRET: string = process.env.JWT_SECRET || "your-secret-key-change-this";
const JWT_EXPIRATION: string = process.env.JWT_EXPIRATION || "7d";

export const generateToken = (payload: IJWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRATION,
    algorithm: "HS256",
  } as jwt.SignOptions);
};

export const verifyToken = (token: string): IJWTPayload => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as IJWTPayload;
    return decoded;
  } catch (error) {
    throw new Error(`Invalid or expired token`);
  }
};

export const extractTokenFromHeader = (authHeader: string): string => {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Invalid authorization header format");
  }
  return authHeader.slice(7);
};

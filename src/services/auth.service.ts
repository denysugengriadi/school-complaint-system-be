import { hashPassword, verifyPassword } from "../utils/password.js";
import { generateToken } from "../lib/jwt.js";
import type {
  IUserRegister,
  IUserLogin,
  IAuthToken,
  UserRole,
} from "../types/auth.types.js";
import prisma from "../lib/prisma.js";

export const registerUser = async (data: IUserRegister): Promise<IAuthToken> => {
  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error("Email already registered");
    }

    if (data.password.length < 6) {
      throw new Error("Password must be at least 6 characters");
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role || "USER",},
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const accessToken = generateToken({
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
    });

    return {
      accessToken,
      user: {
        ...user,
        role: user.role as UserRole,
      },
    };
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (data: IUserLogin): Promise<IAuthToken> => {
  try {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error("Email or password incorrect");
    }

    if (user.deletedAt !== null) {
      throw new Error("User account has been deleted");
    }

    const isPasswordValid = await verifyPassword(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error("Email or password incorrect");
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
        createdAt: user.createdAt,
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getUserProfile = async (userId: number) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user && "deletedAt" in user && user.deletedAt !== null) {
      throw new Error("User account has been deleted");
    }

    return user;
  } catch (error) {
    throw error;
  }
};

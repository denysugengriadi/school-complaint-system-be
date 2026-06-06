export type UserRole = "ADMIN" | "USER";

export interface IUserRegister {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface IUserLogin {
  email: string;
  password: string;
}

export interface IUserAuth {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface IAuthToken {
  accessToken: string;
  user: IUserAuth;
}

export interface IJWTPayload {
  id: number;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface IAuthenticatedRequest {
  user?: IJWTPayload;
}

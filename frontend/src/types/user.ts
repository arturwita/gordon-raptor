import type { ToEnum } from "./common";

export const UserRole = {
  User: "USER",
  Admin: "ADMIN",
} as const;

export type UserJwtPayload = {
  sub: string;
  email: string;
  firstName?: string;
  lastName?: string;
  picture?: string;
  role: ToEnum<typeof UserRole>;
  exp: number;
  iat: number;
};

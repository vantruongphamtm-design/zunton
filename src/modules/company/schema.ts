import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email(),
  password: z.string().min(8, "At least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Required"),
});

export const createCompanySchema = z.object({
  name: z.string().min(1, "Required"),
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(["ADMIN", "STAFF"]),
});

export const acceptInviteSchema = z.object({
  token: z.string().min(1),
});

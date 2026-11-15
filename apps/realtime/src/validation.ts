import { z } from "zod";

export const roleSchema = z.enum(["student", "alumni", "faculty", "staff", "affiliate"]);

export const profileSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().trim().min(1).max(60),
  role: roleSchema,
  hallId: z.string().max(80).nullish(),
  departmentId: z.string().max(80).nullish(),
  batchYear: z.number().int().min(1900).max(2100).nullish(),
  headline: z.string().max(160).nullish(),
  avatarSeed: z.string().max(160).default("salaam"),
});

export const joinSchema = z.object({
  zoneId: z.string().min(1).max(80),
  profile: profileSchema,
});

export const moveSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

export const chatSchema = z.object({
  zoneId: z.string().min(1).max(80),
  body: z.string().trim().min(1, "Say something first").max(500, "Keep it under 500 characters"),
});

export type JoinInput = z.infer<typeof joinSchema>;
export type ChatInput = z.infer<typeof chatSchema>;

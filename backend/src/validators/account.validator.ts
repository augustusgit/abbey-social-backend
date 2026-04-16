import { z } from "zod";

export const updateAccountSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(32, "Username must be 32 characters or fewer")
    .regex(/^[a-zA-Z0-9_.]+$/, "Username can only contain letters, numbers, underscore and dot")
    .transform((value) => value.toLowerCase())
    .optional(),
  bio: z.string().trim().max(240).nullable().optional(),
  location: z.string().trim().max(120).nullable().optional(),
  website: z.string().trim().url().max(200).nullable().optional(),
  birthday: z.string().datetime().nullable().optional()
});

export type UpdateAccountBody = z.infer<typeof updateAccountSchema>;

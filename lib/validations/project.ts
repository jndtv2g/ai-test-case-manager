import { z } from "zod";

const KEY_PATTERN = /^[A-Z0-9]{2,10}$/;

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(80),
  key: z
    .string()
    .trim()
    .min(1, "Key is required.")
    .transform((value) => value.toUpperCase())
    .refine((value) => KEY_PATTERN.test(value), {
      message: "Key must be 2–10 letters or numbers (for example ATC).",
    }),
  description: z
    .string()
    .trim()
    .max(500, "Description is too long.")
    .optional()
    .transform((value) => value || undefined),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

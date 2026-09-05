import { z } from "zod";

export const testCasePriorities = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
] as const;

export const testCaseStatuses = ["DRAFT", "READY", "DEPRECATED"] as const;

export const testCaseSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  description: z
    .string()
    .trim()
    .max(2000, "Description is too long.")
    .optional()
    .transform((value) => value || undefined),
  priority: z.enum(testCasePriorities, {
    error: "Priority must be CRITICAL, HIGH, MEDIUM, or LOW.",
  }),
  status: z.enum(testCaseStatuses, {
    error: "Status must be DRAFT, READY, or DEPRECATED.",
  }),
});

export const testStepSchema = z.object({
  action: z.string().trim().min(1, "Action is required.").max(2000),
  expectedResult: z
    .string()
    .trim()
    .min(1, "Expected result is required.")
    .max(2000),
});

export type TestCaseInput = z.infer<typeof testCaseSchema>;
export type TestStepInput = z.infer<typeof testStepSchema>;

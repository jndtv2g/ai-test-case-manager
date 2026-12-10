import { z } from "zod";
import { testCasePriorities, testCaseStatuses } from "@/lib/validations/test-case";

function firstString(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

function optionalEnum<T extends readonly string[]>(values: T) {
  return z
    .string()
    .optional()
    .transform((value) =>
      value && (values as readonly string[]).includes(value)
        ? (value as T[number])
        : undefined,
    );
}

export const searchFiltersSchema = z.object({
  q: z
    .string()
    .optional()
    .transform((value) => {
      const trimmed = value?.trim() ?? "";
      if (!trimmed) {
        return undefined;
      }
      return trimmed.slice(0, 200);
    }),
  project: z
    .string()
    .optional()
    .transform((value) => {
      const trimmed = value?.trim() ?? "";
      return trimmed || undefined;
    }),
  priority: optionalEnum(testCasePriorities),
  status: optionalEnum(testCaseStatuses),
});

export type SearchFilters = z.infer<typeof searchFiltersSchema>;

export function parseSearchFilters(
  searchParams: Record<string, string | string[] | undefined>,
): SearchFilters {
  return searchFiltersSchema.parse({
    q: firstString(searchParams.q),
    project: firstString(searchParams.project),
    priority: firstString(searchParams.priority),
    status: firstString(searchParams.status),
  });
}

export function hasSearchFilters(
  filters: SearchFilters,
  options?: { ignoreProject?: boolean },
) {
  return Boolean(
    filters.q ||
      filters.priority ||
      filters.status ||
      (!options?.ignoreProject && filters.project),
  );
}

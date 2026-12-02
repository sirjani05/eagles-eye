import { getSupabaseClient } from "@/lib/supabase";
import type { CourseRow, ProviderRow } from "@/lib/database.types";

export const PUBLIC_PROVIDER_COLUMNS =
  "id,owner_id,name,description,location,website,contact_email,created_at,updated_at";
export const COURSE_COLUMNS =
  "id,provider_id,title,description,course_type,schedule,format,location,duration_weeks,price,currency,status,created_at,updated_at";

export type PublicProvider = Pick<
  ProviderRow,
  "id" | "owner_id" | "name" | "description" | "location" | "website" | "contact_email" | "created_at" | "updated_at"
>;

export interface CatalogCourse extends CourseRow {
  provider_name: string;
  provider_location: string | null;
}

export interface CourseFilters {
  query?: string;
  location?: string;
  courseType?: string;
  format?: string;
  schedule?: string;
  maxPrice?: number;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "for",
  "in",
  "on",
  "the",
  "to",
  "with",
  "course",
  "courses",
  "affordable",
  "cheap",
  "cheaper",
  "low",
  "cost",
]);
const NUMBER_WORDS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
};

async function withRetry<T>(
  fn: () => Promise<T>,
  context: string,
  maxRetries = 3,
): Promise<T> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries && isNetworkError(err)) {
        const delay = 1000 * attempt;
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw new Error(`Could not ${context}: ${formatError(err)}`);
    }
  }

  throw new Error(`Could not ${context}: ${formatError(lastError)}`);
}

function isNetworkError(err: unknown): boolean {
  if (err instanceof TypeError && err.message === "Failed to fetch") return true;
  if (err instanceof Error) {
    return (
      err.message.includes("Failed to fetch") ||
      err.message.includes("network") ||
      err.message.includes("ECONNREFUSED") ||
      err.message.includes("ENOTFOUND")
    );
  }
  return false;
}

function formatError(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message;
    if (msg === "Failed to fetch") {
      return "network error — check that your Supabase URL is reachable and that CORS allows requests from your dev origin (e.g. http://localhost:8080).";
    }
    return msg;
  }
  return String(err);
}

export async function listPublishedCourses(): Promise<CatalogCourse[]> {
  return withRetry(
    async () => {
      const supabase = getSupabaseClient();
      const [{ data: courses, error: coursesError }, { data: providers, error: providersError }] =
        await Promise.all([
          supabase
            .from("courses")
            .select(COURSE_COLUMNS)
            .eq("status", "published")
            .order("created_at", { ascending: false }),
          supabase.from("providers").select("id,name,location").order("name"),
        ]);

      if (coursesError) throw coursesError;
      if (providersError) throw providersError;

      const providersById = new Map(
        (providers ?? []).map((provider) => [provider.id, provider]),
      );

      return (courses ?? []).map((course) => {
        const provider = providersById.get(course.provider_id);
        return {
          ...course,
          provider_name: provider?.name ?? "Provider",
          provider_location: provider?.location ?? null,
        };
      });
    },
    "load catalogue",
  );
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").trim().toLocaleLowerCase();
}

export function findCourseMatches(
  courses: CatalogCourse[],
  filters: CourseFilters,
): CatalogCourse[] {
  const query = normalize(filters.query);
  const tokens = query
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token))
    .map((token) => NUMBER_WORDS[token] ?? token);
  const inferredFormat = /\bonline\b/i.test(query)
    ? "online"
    : /\bin[\s-]?person\b/i.test(query)
      ? "in-person"
      : /\bhybrid\b/i.test(query)
        ? "hybrid"
        : "";
  const inferredDuration = query.match(
    /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*[- ]?weeks?\b/i,
  );
  const durationValue = inferredDuration?.[1];
  const requestedDuration = durationValue
    ? Number(durationValue) || Number(NUMBER_WORDS[durationValue.toLocaleLowerCase()])
    : undefined;
  const asksForWeekends = /\bweekends?\b/i.test(query);
  const asksForAffordable = /\baffordable\b|\bcheap(?:er)?\b|\blow[- ]cost\b/i.test(query);

  const matches = courses.flatMap((course) => {
    if (filters.location && !normalize(`${course.location ?? ""} ${course.provider_location}`).includes(normalize(filters.location))) {
      return [];
    }
    if (filters.courseType && normalize(course.course_type) !== normalize(filters.courseType)) return [];
    if (filters.format && course.format !== filters.format) return [];
    if (filters.schedule && !normalize(course.schedule).includes(normalize(filters.schedule))) return [];
    if (filters.maxPrice !== undefined && (course.price === null || course.price > filters.maxPrice)) return [];
    if (inferredFormat && course.format !== inferredFormat) return [];
    if (requestedDuration !== undefined && course.duration_weeks !== requestedDuration) return [];
    if (asksForWeekends && !/\bweekends?\b/i.test(course.schedule ?? "")) return [];

    const searchable = normalize([
      course.title,
      course.description,
      course.course_type,
      course.schedule,
      course.format,
      course.location,
      course.provider_location,
      course.provider_name,
      course.duration_weeks === null ? "" : `${course.duration_weeks} weeks`,
    ].join(" "));
    const score = tokens.reduce((total, token) => total + (searchable.includes(token) ? 1 : 0), 0);
    if (tokens.length > 0 && score === 0) return [];
    return [{ course, score }];
  });

  matches.sort((a, b) => {
    if (asksForAffordable && a.course.price !== b.course.price) {
      if (a.course.price === null) return 1;
      if (b.course.price === null) return -1;
      return a.course.price - b.course.price;
    }
    return b.score - a.score;
  });

  return matches.map(({ course }) => course);
}

export function getMissingCourseDetails(course: CatalogCourse): string[] {
  const missing: string[] = [];
  if (course.price === null) missing.push("price");
  if (!course.schedule) missing.push("schedule");
  if (!course.location && !course.provider_location) missing.push("location");
  if (course.duration_weeks === null) missing.push("duration");
  if (!course.description) missing.push("description");
  return missing;
}

export async function getPublicProvider(id: string): Promise<PublicProvider | null> {
  return withRetry(
    async () => {
      const { data, error } = await getSupabaseClient()
        .from("providers")
        .select(PUBLIC_PROVIDER_COLUMNS)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    `load provider "${id}"`,
  );
}

export async function listProviderCourses(providerId: string): Promise<CourseRow[]> {
  return withRetry(
    async () => {
      const { data, error } = await getSupabaseClient()
        .from("courses")
        .select(COURSE_COLUMNS)
        .eq("provider_id", providerId)
        .eq("status", "published")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    `load provider courses`,
  );
}
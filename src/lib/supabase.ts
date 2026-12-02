import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

let client: SupabaseClient<Database> | undefined;

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (client) return client;

  const url =
    import.meta.env["VITE_SUPABASE_URL"] ??
    import.meta.env["NEXT_PUBLIC_SUPABASE_URL"];
  const key =
    import.meta.env["VITE_SUPABASE_ANON_KEY"] ??
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
    import.meta.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

  if (!url) {
    throw new Error(
      "Missing Supabase URL. Set VITE_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL in your environment variables.",
    );
  }

  if (!key) {
    throw new Error(
      "Missing Supabase anon key. Set VITE_SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your environment variables.",
    );
  }

  if (!isValidUrl(url)) {
    throw new Error(
      `Invalid Supabase URL: "${url}". It must be a valid https:// or http:// URL (e.g., https://your-project.supabase.co).`,
    );
  }

  client = createClient<Database>(url, key);
  return client;
}

export async function getSupabaseClientWithRetry(
  maxRetries = 3,
  baseDelayMs = 1000,
): Promise<SupabaseClient<Database>> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return getSupabaseClient();
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        const delay = baseDelayMs * attempt;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}
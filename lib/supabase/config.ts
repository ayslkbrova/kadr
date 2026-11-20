/**
 * Public Supabase settings. Both values are safe in the browser:
 * Row Level Security in supabase/migrations decides what each visitor can read or write.
 * When they are missing the app runs in demo mode on sample data.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const PORTFOLIO_BUCKET = "portfolio";

export function publicImageUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${PORTFOLIO_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

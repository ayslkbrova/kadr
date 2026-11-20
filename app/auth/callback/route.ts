import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

/** Email confirmation and magic links land here, then continue to `next`. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  const supabase = await getServerSupabase();
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
    // Opened in a different browser than the one used to sign up: Supabase has
    // already confirmed the email, this browser just has no session yet.
    return NextResponse.redirect(new URL("/auth?confirmed=1", url.origin));
  }
  return NextResponse.redirect(new URL("/auth?error=link", url.origin));
}

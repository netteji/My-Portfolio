import { defaultContent } from "@/lib/default-content";
import type { ContentRow, SiteContent } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export async function getAdminMembership(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data, error } = await supabase.from("portfolio_admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (error) {
    console.error("Portfolio admin membership lookup failed", { code: error.code });
    return "unavailable";
  }
  return data ? "allowed" : "denied";
}

export async function getPublishedContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) return defaultContent;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_published_portfolio");
  if (error) console.error("Published portfolio could not be loaded", { code: error.code });
  return (data as SiteContent | null) ?? defaultContent;
}

export async function getAdminContent(): Promise<ContentRow | null> {
  const fallback: ContentRow = { id: "main", content: defaultContent, published: false, updated_at: new Date(0).toISOString(), updated_by: null };
  if (!isSupabaseConfigured()) return fallback;
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_content").select("id, content, published, updated_at, updated_by").eq("id", "main").maybeSingle();
  if (error) {
    console.error("Portfolio draft could not be loaded", { code: error.code });
    return null;
  }
  return (data as ContentRow | null) ?? fallback;
}

import { defaultContent } from "@/lib/default-content";
import type { ContentRow, SiteContent } from "@/lib/content";
import { createClient } from "@/lib/supabase/server";

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export async function getPublishedContent(): Promise<SiteContent> {
  if (!isSupabaseConfigured()) return defaultContent;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_published_portfolio");
  return (data as SiteContent | null) ?? defaultContent;
}

export async function getAdminContent(): Promise<ContentRow> {
  const fallback: ContentRow = { id: "main", content: defaultContent, published: false, updated_at: new Date(0).toISOString(), updated_by: null };
  if (!isSupabaseConfigured()) return fallback;
  const supabase = await createClient();
  const { data } = await supabase.from("site_content").select("*").eq("id", "main").maybeSingle();
  return (data as ContentRow | null) ?? fallback;
}

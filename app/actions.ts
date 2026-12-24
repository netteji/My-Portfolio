"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { SiteContent } from "@/lib/content";
import { isPublicLink } from "@/lib/sections";
import { getAdminMembership, isSupabaseConfigured } from "@/lib/supabase/content";

const tone = z.enum(["coral", "indigo", "mint"]);
const link = z.object({ label: z.string().min(1), url: z.string().min(1) });
const optionalPublicUrl = z.string().trim().max(2048)
  .refine((value) => !value || isPublicLink(value), "Use a full http or https URL.");
const sectionItemSchema = z.object({
  id: z.uuid(),
  title: z.string().max(180),
  detail: z.string().max(180),
  body: z.string().max(24000),
  url: optionalPublicUrl,
  imageUrl: optionalPublicUrl,
});

const contentSchema = z.object({
  seo: z.object({ title: z.string().min(1), description: z.string().min(1) }),
  profile: z.object({ firstName: z.string().min(1), lastName: z.string().min(1), shortRole: z.string().min(1), availability: z.string(), headline: z.string().min(1), intro: z.string().min(1), portraitUrl: z.string().min(1), primaryCta: z.string().min(1), primaryCtaUrl: z.string().min(1) }),
  socialLinks: z.array(link),
  about: z.object({ title: z.string().min(1), subtitle: z.string(), lead: z.string(), body: z.string(), years: z.string(), yearsLabel: z.string(), linkLabel: z.string(), linkUrl: z.string(), stats: z.array(z.object({ value: z.string(), label: z.string() })) }),
  experience: z.object({ title: z.string().min(1), subtitle: z.string() }),
  experiences: z.array(z.object({ id: z.string(), period: z.string(), role: z.string(), company: z.string(), location: z.string(), summary: z.string(), tags: z.array(z.string()), tone })),
  stack: z.object({ title: z.string(), subtitle: z.string(), items: z.array(z.object({ id: z.string(), label: z.string(), title: z.string(), description: z.string(), tone: tone.or(z.literal("ink")) })) }),
  work: z.object({ title: z.string(), ctaLabel: z.string(), ctaUrl: z.string(), projects: z.array(z.object({ id: z.string(), category: z.string(), year: z.string(), title: z.string(), description: z.string(), url: z.string(), imageUrl: z.string(), tone })) }),
  writing: z.object({ title: z.string(), subtitle: z.string(), articles: z.array(z.object({ id: z.string(), date: z.string(), title: z.string(), url: z.string() })) }),
  contact: z.object({ prompt: z.string(), title: z.string(), email: z.string(), links: z.array(link) }),
  footer: z.string(),
  sections: z.object({
    order: z.array(z.string().max(80)).max(36),
    extra: z.array(z.object({
      id: z.string().regex(/^section-[0-9a-f-]{36}$/),
      kind: z.enum(["blog", "repositories", "certificates", "testimonials", "custom"]),
      title: z.string().max(80),
      items: z.array(sectionItemSchema).max(100),
    })).max(30).refine((sections) => new Set(sections.map(({ id }) => id)).size === sections.length),
  }).optional(),
});

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session expired. Sign in again.");
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") throw new Error("Two-factor verification is required.");
  const membership = await getAdminMembership(supabase, user.id);
  if (membership === "unavailable") throw new Error("Admin access could not be verified. Check the Supabase connection and server logs.");
  if (membership !== "allowed") throw new Error("This account is not authorized to manage the portfolio.");
  return { supabase, user };
}

export async function login(_: { error: string }, formData: FormData) {
  if (!isSupabaseConfigured()) return { error: "Configure Supabase before signing in." };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error?.code === "invalid_credentials" || error?.code === "email_not_confirmed") {
      return { error: "Sign-in failed. Check your credentials and make sure your email is confirmed." };
    }
    if (error?.status === 429) return { error: "Too many sign-in attempts. Wait a moment and try again." };
    if (error) {
      console.error("Portfolio sign-in failed", { code: error.code, status: error.status });
      return { error: "Sign-in is unavailable. Check your Supabase Auth configuration and try again." };
    }
  } catch {
    console.error("Portfolio sign-in request could not start or complete.");
    return { error: "Sign-in is unavailable. Check your Supabase URL and publishable key." };
  }
  redirect("/admin/mfa");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function saveContent(payload: string, publish: boolean) {
  const failureMessage = publish ? "Could not publish the portfolio." : "Could not save the draft.";
  try {
    const { supabase, user } = await requireAdmin();
    const content: SiteContent = contentSchema.parse(JSON.parse(payload));
    const row = {
      id: "main",
      content,
      updated_by: user.id,
      updated_at: new Date().toISOString(),
      ...(publish ? { published_content: content, published: true } : {}),
    };
    const { error } = await supabase.from("site_content").upsert(row, { defaultToNull: false });
    if (error) {
      console.error("Portfolio write failed", { code: error.code, publish });
      if (error.code === "42501") return { ok: false, message: `${failureMessage} Verify your admin access and two-factor session.` };
      return { ok: false, message: `${failureMessage} Check the server logs for the Supabase error code.` };
    }
    revalidatePath("/");
    revalidatePath("/admin/content");
    return { ok: true, message: publish ? "Changes saved and published." : "Draft saved." };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return { ok: false, message: `Check ${issue.path.join(".") || "the content"}: ${issue.message}` };
    }
    return { ok: false, message: error instanceof Error ? error.message : "Unable to save changes." };
  }
}

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MfaGate } from "@/components/admin/mfa-gate";
import { signOut } from "@/app/actions";
import { getAdminMembership, isSupabaseConfigured } from "@/lib/supabase/content";

export default async function MfaPage() {
  if (!isSupabaseConfigured()) redirect("/admin/login");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const membership = await getAdminMembership(supabase, user.id);
  if (membership !== "allowed") return <main className="mfa-page"><section className="mfa-card">
    <h1>{membership === "denied" ? "Account not authorized" : "Admin access could not be verified"}</h1>
    <p>{membership === "denied"
      ? "Ask the portfolio owner to add your account from this Supabase project to the portfolio admin allowlist."
      : "Try reloading this page. If the issue persists, check the Supabase migration and server logs."}</p>
    <form action={signOut}><button className="admin-button primary" type="submit">Sign out</button></form>
  </section></main>;
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") redirect("/admin/content");
  return <main className="mfa-page"><MfaGate email={user.email ?? "admin"} /></main>;
}

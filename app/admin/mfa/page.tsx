import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MfaGate } from "@/components/admin/mfa-gate";
import { signOut } from "@/app/actions";
import { isSupabaseConfigured } from "@/lib/supabase/content";

export default async function MfaPage() {
  if (!isSupabaseConfigured()) redirect("/admin/login");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: admin } = await supabase.from("portfolio_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) return <main className="mfa-page"><section className="mfa-card">
    <h1>Account not authorized</h1>
    <p>This account is not on the portfolio admin allowlist.</p>
    <form action={signOut}><button className="admin-button primary" type="submit">Sign out</button></form>
  </section></main>;
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel === "aal2") redirect("/admin/content");
  return <main className="mfa-page"><MfaGate email={user.email ?? "admin"} /></main>;
}

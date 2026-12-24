import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import { getAdminMembership, isSupabaseConfigured } from "@/lib/supabase/content";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) redirect("/admin/login");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.currentLevel !== "aal2") redirect("/admin/mfa");
  const membership = await getAdminMembership(supabase, user.id);
  if (membership !== "allowed") return (
    <main className="access-denied">
      <ShieldCheck />
      <h1>{membership === "denied" ? "Account not authorized" : "Admin access could not be verified"}</h1>
      <p>{membership === "denied"
        ? "Your account is signed in but is missing from the portfolio admin allowlist."
        : "Try reloading this page. If the issue persists, check the Supabase migration and server logs."}</p>
      <form action={signOut}><button className="back-link link-button" type="submit">Sign out and return</button></form>
    </main>
  );
  return children;
}

function ShieldCheck() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.5 3 7.7 7.5 9.5 4.5-1.8 7.5-5 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2 2 4.5-4.5"/></svg>; }

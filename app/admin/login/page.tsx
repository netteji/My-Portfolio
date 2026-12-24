import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/admin/login-form";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/content";

export default async function LoginPage() {
  const configured = isSupabaseConfigured();
  if (configured) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect("/admin/mfa");
  }
  return <main className="auth-page"><section className="auth-brand"><Link href="/" className="admin-logo">AM</Link><div><p>Portfolio publishing desk</p><h1>Make the work unmistakably yours.</h1><span>Edit every public detail from one secure workspace.</span></div></section><section className="auth-panel"><LoginForm configured={configured} /></section></main>;
}

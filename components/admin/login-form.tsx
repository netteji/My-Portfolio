"use client";

import { useActionState } from "react";
import { LockKeyhole, LogIn } from "lucide-react";
import { login } from "@/app/actions";
import Link from "next/link";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, { error: "" });
  return <div className="auth-card"><div className="auth-icon"><LockKeyhole size={22} /></div><h2>Admin sign in</h2><p>Password authentication is followed by a required authenticator-code check.</p>{!configured && <div className="notice error">Add the Supabase environment variables before signing in.</div>}<form action={action}><label>Email<input name="email" type="email" autoComplete="email" required disabled={!configured} /></label><label>Password<input name="password" type="password" autoComplete="current-password" required disabled={!configured} /></label>{state?.error && <div className="notice error" role="alert">{state.error}</div>}<button className="admin-button primary" disabled={pending || !configured}>{pending ? "Signing in…" : <><LogIn size={17} /> Continue securely</>}</button></form><Link className="back-link" href="/">Return to portfolio</Link></div>;
}

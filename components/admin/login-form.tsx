"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, LockKeyhole, LogIn } from "lucide-react";
import { login } from "@/app/actions";
import Link from "next/link";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, { error: "" });
  const [email, setEmail] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const toggleLabel = passwordVisible ? "Hide password" : "Show password";

  return (
    <div className="auth-card">
      <div className="auth-icon"><LockKeyhole size={22} /></div>
      <h2>Admin sign in</h2>
      <p>Password authentication is followed by a required authenticator-code check.</p>
      {!configured && <div className="notice error" role="alert">Add the Supabase environment variables before signing in.</div>}
      <form action={action} onSubmit={() => setPasswordVisible(false)}>
        <label>Email
          <input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={!configured} />
        </label>
        <div className="password-field">
          <label htmlFor="admin-password">Password</label>
          <div className="password-input">
            <input id="admin-password" name="password" type={passwordVisible ? "text" : "password"}
              autoComplete="current-password" autoCapitalize="none" spellCheck={false} required disabled={!configured} />
            <button type="button" className="password-toggle" aria-label={toggleLabel} aria-controls="admin-password"
              title={toggleLabel} disabled={pending || !configured} onClick={() => setPasswordVisible((visible) => !visible)}>
              {passwordVisible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {state?.error && <div className="notice error" role="alert">{state.error}</div>}
        <button className="admin-button primary" disabled={pending || !configured}>
          {pending ? "Signing in…" : <><LogIn size={17} /> Continue securely</>}
        </button>
      </form>
      <Link className="back-link" href="/">Return to portfolio</Link>
    </div>
  );
}

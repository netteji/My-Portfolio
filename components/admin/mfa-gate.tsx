"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { KeyRound, ShieldCheck } from "lucide-react";
import { signOut } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";

type Setup = { factorId: string; qr: string; secret: string };

export function MfaGate({ email }: { email: string }) {
  const router = useRouter();
  const [setup, setSetup] = useState<Setup>();
  const [factorIds, setFactorIds] = useState<string[]>([]);
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadFactors() {
      const { data, error } = await createClient().auth.mfa.listFactors();
      if (!active) return;
      if (error) {
        setError("Could not load your authenticators. Reload this page to retry.");
      } else {
        const ids = data.totp.map((factor) => factor.id);
        setFactorIds(ids);
        setFactorId(ids[0] ?? "");
        setReady(true);
      }
      setLoading(false);
    }
    void loadFactors();
    return () => { active = false; };
  }, []);

  async function enroll() {
    setBusy(true);
    setError("");
    try {
      const { data, error } = await createClient().auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Portfolio ${crypto.randomUUID()}`,
        issuer: "Portfolio",
      });
      if (error) {
        const detail = error.code ?? (error.status ? `HTTP ${error.status}` : "connection error");
        if (error.code === "mfa_totp_enroll_not_enabled") {
          setError(`Enable TOTP enrollment in your Supabase Auth settings (${detail}).`);
        } else if (error.code === "too_many_enrolled_mfa_factors") {
          setError(`This account has reached its authenticator limit. Ask your project owner to review unfinished enrollments (${detail}).`);
        } else {
          setError(`Could not set up an authenticator (${detail}). Try again or contact your Supabase project owner.`);
        }
        return;
      }
      setSetup({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    } catch {
      setError("Could not complete the enrollment request. Reload this page and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = setup?.factorId ?? factorId;
    if (!id || busy || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: id, code });
    if (error) {
      setError(error.code === "mfa_totp_verify_not_enabled"
        ? "Authenticator verification is disabled. Enable TOTP verification in your Supabase Auth settings."
        : "That code was not accepted. Check your authenticator and try a fresh code.");
      setBusy(false);
      return;
    }
    router.replace("/admin/content");
    router.refresh();
  }

  return (
    <section className="mfa-card">
      <div className="auth-icon"><ShieldCheck size={24} /></div>
      <p className="mfa-account">Signed in as {email}</p>
      <h1>{factorId ? "Enter your authenticator code" : "Set up two-factor authentication"}</h1>
      <p>{factorId ? "Enter the current six-digit code from your authenticator app." : "Use a TOTP app such as Google Authenticator or 1Password to secure this account."}</p>
      {loading && <div className="mfa-skeleton" aria-label="Loading authenticators" />}
      {error && <div className="notice error" role="alert">{error}</div>}
      {ready && !setup && !factorId && (
        <button type="button" className="admin-button primary" disabled={busy} onClick={enroll}>
          {busy ? "Preparing…" : "Set up authenticator"}
        </button>
      )}
      {setup && (
        <div className="qr-block">
          <Image src={setup.qr} alt="Scan this QR code with your authenticator" width={190} height={190} unoptimized />
          <div><span>Manual setup key</span><code>{setup.secret}</code></div>
        </div>
      )}
      {(setup || factorId) && (
        <form onSubmit={verify}>
          {factorIds.length > 1 && (
            <label className="editor-field">Authenticator
              <select value={factorId} onChange={(event) => setFactorId(event.target.value)} disabled={busy}>
                {factorIds.map((id, index) => <option key={id} value={id}>Authenticator {index + 1}</option>)}
              </select>
            </label>
          )}
          <label>Six-digit code
            <input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" placeholder="000000" required />
          </label>
          <button className="admin-button primary" disabled={busy || code.length !== 6}>
            {busy ? "Verifying…" : <><KeyRound size={17} /> Verify and continue</>}
          </button>
        </form>
      )}
      <form action={signOut}><button className="back-link link-button" type="submit">Use a different account</button></form>
    </section>
  );
}

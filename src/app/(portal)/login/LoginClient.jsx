"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { SUPER_ADMIN_EMAIL } from "@/lib/auth/rbac";
import { validatePassword } from "@/lib/auth/password";
import { label, input, primaryButton, errorBox, okBox } from "../ui";

const iconInput = input.replace("px-3.5", "pr-3.5 pl-10");
const fieldIcon =
  "absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted,#5a6e3a)]";

export default function LoginClient({ configured }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isSuperAdminEmail = email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;

  // Email recovery exists only for the super admin, the one address with an
  // inbox. The link from that email lands here with ?reset=true.
  useEffect(() => {
    if (!configured) return;

    const params = new URLSearchParams(window.location.search);
    const linkError = params.get("error_description");
    const timer = linkError
      ? setTimeout(() => setErrorMsg("This reset link is invalid or has expired."), 0)
      : null;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setIsRecovery(true);
    });

    if (params.get("reset") === "true" && !linkError) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) setIsRecovery(true);
      });
    }

    return () => {
      if (timer) clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [configured]);

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const problem = validatePassword(newPassword, SUPER_ADMIN_EMAIL);
    if (problem) return setErrorMsg(problem);
    if (newPassword !== confirmPassword) return setErrorMsg("Passwords do not match.");

    setIsLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setIsLoading(false);
    if (error) return setErrorMsg("Could not update password. Try again.");
    router.replace("/portal");
    router.refresh();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!configured) return;
    setErrorMsg("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Sign-in failed. Try again.");
        setPassword("");
        return;
      }
      router.replace(data.mustChangePassword ? "/portal/password" : "/portal");
      router.refresh();
    } catch {
      setErrorMsg("Network error. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuperAdminReset = async () => {
    setErrorMsg("");
    try {
      await supabase.auth.resetPasswordForEmail(SUPER_ADMIN_EMAIL, {
        redirectTo: `${window.location.origin}/login?reset=true`,
      });
    } catch {
      // Same message either way.
    }
    setResetSent(true);
  };

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--color-border,#dde8c0)] bg-[var(--color-bg-card,#ffffff)] p-8 shadow-xl dark:border-[var(--color-border,#1e1e1e)] dark:bg-[var(--color-bg-card,#141414)]">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-accent-subtle,#d4f07a)] text-[var(--color-accent,#51731a)] dark:bg-[var(--color-accent-subtle,#1e2e08)] dark:text-[var(--color-accent,#a3e635)]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isRecovery ? "Set a new password" : "Sign in to WEFIK Workspace"}
          </h1>
          <p className="mt-1 text-xs text-[var(--color-text-muted,#5a6e3a)] dark:text-[var(--color-text-muted,#c8ccd4)]">
            {isRecovery
              ? "Choose a new password for the admin account"
              : "For the WEFIK team only"}
          </p>
        </div>

        {!configured ? (
          <div className="space-y-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-center text-xs text-amber-700 dark:text-amber-400">
            <p className="font-semibold">Sign-in unavailable</p>
            <p className="text-[11px] opacity-80">
              The sign-in service is not set up yet. Contact the WEFIK admin.
            </p>
          </div>
        ) : (
          <>
            {errorMsg && (
              <div role="alert" className={`mb-6 ${errorBox}`}>
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {resetSent && (
              <div role="status" className={`mb-6 ${okBox}`}>
                A reset link has been sent to {SUPER_ADMIN_EMAIL}.
              </div>
            )}

            {isRecovery ? (
              <form onSubmit={handleSetPassword} className="space-y-4">
                <div>
                  <label htmlFor="new-password" className={label}>
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    required
                    minLength={10}
                    maxLength={72}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={input}
                  />
                </div>
                <div>
                  <label htmlFor="confirm-password" className={label}>
                    Confirm password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    required
                    minLength={10}
                    maxLength={72}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={input}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading || !newPassword || !confirmPassword}
                  className={`mt-2 w-full ${primaryButton}`}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <span>Save password</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className={label}>
                    Email
                  </label>
                  <div className="relative">
                    <Mail className={fieldIcon} />
                    <input
                      id="login-email"
                      type="email"
                      required
                      autoComplete="username"
                      maxLength={254}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@wefik.in"
                      className={iconInput}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="login-password" className={label}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock className={fieldIcon} />
                    <input
                      id="login-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      maxLength={200}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className={iconInput}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !email.trim() || !password}
                  className={`mt-2 w-full ${primaryButton}`}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <p className="pt-2 text-center text-[11px] text-[var(--color-text-muted,#5a6e3a)] dark:text-[var(--color-text-muted,#c8ccd4)]">
                  Forgot your password? Ask the WEFIK admin to reset it.
                  {isSuperAdminEmail && !resetSent && (
                    <>
                      {" "}
                      <button
                        type="button"
                        onClick={handleSuperAdminReset}
                        className="text-[var(--color-accent,#51731a)] hover:underline dark:text-[var(--color-accent,#a3e635)]"
                      >
                        Email me a reset link
                      </button>
                    </>
                  )}
                </p>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

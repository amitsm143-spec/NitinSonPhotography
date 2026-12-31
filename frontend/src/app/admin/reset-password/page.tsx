"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";

function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    if (!token) {
      setError("This reset link is missing its token. Request a new link.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          Array.isArray(body?.message)
            ? body.message.join(", ")
            : body?.message || "The password could not be updated.",
        );
      }
      setDone(true);
    } catch (resetError) {
      setError((resetError as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-obsidian p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-paper/50 hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Public site
        </Link>
        <div>
          <p className="text-[0.6rem] uppercase tracking-[0.28em] text-bronze">Studio</p>
          <h1 className="mt-5 font-serif text-5xl leading-[1.05] text-paper">
            A new key
            <br />
            <span className="italic text-paper/75">for the archive.</span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper/55">
            Choose a strong password. The reset link works once and then expires.
          </p>
        </div>
        <p className="max-w-sm text-[0.62rem] uppercase leading-relaxed tracking-[0.18em] text-paper/35">
          Authorised access only. Sessions are logged and cookies are HTTP-only.
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="flex h-11 w-11 items-center justify-center border border-line text-bronze">
            <LockKeyhole className="h-5 w-5" strokeWidth={1.5} />
          </div>

          {done ? (
            <>
              <h2 className="mt-6 font-serif text-3xl text-ink">Password updated</h2>
              <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                Your studio password has been changed. Sign in with the new password.
              </p>
              <Link
                href="/admin/login"
                className="mt-8 flex w-full items-center justify-center bg-ink px-5 py-3.5 text-[0.68rem] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-bronze"
              >
                Go to sign in
              </Link>
            </>
          ) : (
            <>
              <h2 className="mt-6 font-serif text-3xl text-ink">Choose a new password</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                At least eight characters. Longer is better.
              </p>

              <form onSubmit={onSubmit} className="mt-8 space-y-5">
                <label className="block">
                  <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                    New password
                  </span>
                  <span className="relative block">
                    <input
                      required
                      minLength={8}
                      type={show ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full border border-line bg-white px-3.5 py-3 pr-11 text-sm outline-none focus:border-bronze"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShow((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                      aria-label={show ? "Hide password" : "Show password"}
                    >
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </span>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                    Confirm password
                  </span>
                  <input
                    required
                    minLength={8}
                    type={show ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    className="w-full border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-bronze"
                    placeholder="••••••••"
                  />
                </label>

                {error ? (
                  <p className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 bg-ink px-5 py-3.5 text-[0.68rem] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-bronze disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {loading ? "Updating…" : "Update password"}
                </button>
              </form>

              <p className="mt-6 text-xs leading-relaxed text-muted">
                Link expired?{" "}
                <Link
                  href="/admin/forgot-password"
                  className="text-bronze-deep underline-offset-4 hover:underline"
                >
                  Request a new one
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-muted">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}

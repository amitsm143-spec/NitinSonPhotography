"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, MailCheck } from "lucide-react";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setDevResetUrl("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          Array.isArray(body?.message)
            ? body.message.join(", ")
            : body?.message || "The reset request could not be sent.",
        );
      }
      const payload = body?.data ?? body;
      setMessage(
        payload?.message ||
          "If an administrator account exists for that email, a reset link has been sent.",
      );
      if (payload?.devResetUrl) setDevResetUrl(payload.devResetUrl);
    } catch (requestError) {
      setError((requestError as Error).message);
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
            A quiet way
            <br />
            <span className="italic text-paper/75">back in.</span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper/55">
            Enter the administrator email and the studio will send a single-use link
            to choose a new password.
          </p>
        </div>
        <p className="max-w-sm text-[0.62rem] uppercase leading-relaxed tracking-[0.18em] text-paper/35">
          Reset links expire after 60 minutes and stop working once used.
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-sm">
          <div className="flex h-11 w-11 items-center justify-center border border-line text-bronze">
            <KeyRound className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h2 className="mt-6 font-serif text-3xl text-ink">Reset your password</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Use the email address of the administrator account.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                Email
              </span>
              <input
                required
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-bronze"
                placeholder="admin@nitinsonawanephotography.com"
              />
            </label>

            {error ? (
              <p className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            {message ? (
              <div className="border border-line bg-paper px-3.5 py-3 text-sm text-ink">
                <p className="flex items-start gap-2 leading-relaxed">
                  <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                  <span>{message}</span>
                </p>
                {devResetUrl ? (
                  <p className="mt-3 break-all border-t border-line pt-3 text-xs leading-relaxed text-muted">
                    Development link:{" "}
                    <Link
                      href={devResetUrl}
                      className="text-bronze-deep underline-offset-4 hover:underline"
                    >
                      Choose a new password
                    </Link>
                  </p>
                ) : null}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-ink px-5 py-3.5 text-[0.68rem] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-bronze disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>

          <p className="mt-6 text-xs leading-relaxed text-muted">
            <Link
              href="/admin/login"
              className="text-bronze-deep underline-offset-4 hover:underline"
            >
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

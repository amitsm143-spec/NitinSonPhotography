"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then((response) => {
        if (response.ok && mounted) router.replace("/admin");
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, [router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(
          Array.isArray(body?.message)
            ? body.message.join(", ")
            : body?.message || "Those credentials were not accepted.",
        );
      }
      router.replace("/admin");
      router.refresh();
    } catch (loginError) {
      setError((loginError as Error).message);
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
            The archive,
            <br />
            <span className="italic text-paper/75">behind the wall.</span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper/55">
            Photographs, galleries, journals, inquiries and site settings — managed
            from one quiet room.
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
          <h2 className="mt-6 font-serif text-3xl text-ink">Sign in to the studio</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Use the administrator account created during setup.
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
            <label className="block">
              <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
                Password
              </span>
              <span className="relative block">
                <input
                  required
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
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
              {loading ? "Signing in…" : "Enter studio"}
            </button>
          </form>

          <p className="mt-6 text-xs leading-relaxed text-muted">
            Forgot the password?{" "}
            <Link href="/admin/forgot-password" className="text-bronze-deep underline-offset-4 hover:underline">
              Reset it by email
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

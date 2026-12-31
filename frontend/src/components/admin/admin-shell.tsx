"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Film,
  FolderOpen,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  NotebookPen,
  Reply,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { adminNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

const icons = {
  LayoutDashboard,
  Images,
  FolderOpen,
  FolderTree,
  Film,
  NotebookPen,
  UserRound,
  Mail,
  Reply,
  Settings,
} as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    router.replace("/admin/login");
  }

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Studio">
      {adminNav.map((item) => {
        const Icon = icons[item.icon as keyof typeof icons] ?? LayoutDashboard;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 text-[0.72rem] uppercase tracking-[0.14em] transition-colors",
              active
                ? "bg-paper/10 text-paper"
                : "text-paper/55 hover:bg-paper/5 hover:text-paper/90",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.5} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[80vh] bg-[#F6F4EF]">
      <div className="mx-auto flex max-w-[100rem]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-obsidian px-4 py-6 lg:flex">
          <div>
            <div className="px-3 pb-6">
              <p className="text-[0.58rem] uppercase tracking-[0.28em] text-paper/40">
                Studio
              </p>
              <p className="mt-2 font-serif text-xl text-paper">Nitin Sonawane</p>
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-paper/40">
                Archive manager
              </p>
            </div>
            {nav}
          </div>
          <div className="space-y-2 px-3">
            <Link
              href="/"
              target="_blank"
              className="block text-[0.62rem] uppercase tracking-[0.18em] text-paper/45 hover:text-paper"
            >
              View public site ↗
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.18em] text-paper/45 hover:text-paper"
            >
              <LogOut className="h-3.5 w-3.5" /> {loggingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
            <p className="font-serif text-lg text-ink">Studio</p>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-10 w-10 items-center justify-center border border-line text-ink"
              aria-label={open ? "Close studio menu" : "Open studio menu"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          {open ? (
            <nav className="border-b border-line bg-obsidian px-4 py-4 lg:hidden" aria-label="Studio mobile">
              {adminNav.map((item) => {
                const Icon = icons[item.icon as keyof typeof icons] ?? LayoutDashboard;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-2 py-3 text-[0.72rem] uppercase tracking-[0.14em]",
                      active ? "text-paper" : "text-paper/55",
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={logout}
                className="mt-2 flex items-center gap-3 px-2 py-3 text-[0.72rem] uppercase tracking-[0.14em] text-paper/55"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </nav>
          ) : null}

          <div className="px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</div>
          <footer className="border-t border-line px-4 py-6 text-[0.68rem] leading-relaxed text-muted sm:px-6 lg:px-10">
            © 2026 Nitin Sonawane Photography. All photographs are the property of the
            photographer.
          </footer>
        </div>
      </div>
    </div>
  );
}

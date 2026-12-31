"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Film,
  FolderOpen,
  HardDrive,
  Images,
  Mail,
  Star,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AdminStats } from "@/lib/types";
import { formatBytes, formatDate } from "@/lib/utils";
import { Notice, PageHeader, Spinner } from "@/components/admin/ui";

const statusStyles: Record<string, string> = {
  new: "bg-bronze/10 text-bronze-deep",
  in_discussion: "bg-blue-50 text-blue-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  archived: "bg-stone-100 text-stone-500",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<AdminStats>("/admin/stats")
      .then(setStats)
      .catch((loadError) => setError((loadError as Error).message));
  }, []);

  if (error) return <Notice>{error}</Notice>;
  if (!stats) return <Spinner label="Reading the archive…" />;

  const counts = stats.counts;
  const cards = [
    {
      label: "Photographs",
      value: counts.photos,
      sub: `${counts.publishedPhotos} published · ${counts.placeholderPhotos} placeholders`,
      href: "/admin/photos",
      icon: Images,
    },
    {
      label: "Galleries",
      value: counts.activeCategories || counts.categories,
      sub: `${counts.categories} total series`,
      href: "/admin/categories",
      icon: FolderOpen,
    },
    {
      label: "Inquiries",
      value: counts.inquiries,
      sub: `${counts.newInquiries} waiting for a reply`,
      href: "/admin/inquiries",
      icon: Mail,
    },
    {
      label: "Video & journals",
      value: counts.videos + counts.bts,
      sub: `${counts.videos} films · ${counts.bts} journals`,
      href: "/admin/videos",
      icon: Film,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="The studio today"
        description="A working summary of the archive, the queue and the recent activity."
        actions={
          <>
            <Link
              href="/admin/photos"
              className="inline-flex items-center gap-2 bg-ink px-4 py-2.5 text-[0.64rem] uppercase tracking-[0.18em] text-paper hover:bg-bronze"
            >
              <Camera className="h-3.5 w-3.5" /> Add photographs
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[0.64rem] uppercase tracking-[0.18em] text-ink"
            >
              View site <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group border border-line bg-white p-5 transition-colors hover:border-bronze/50"
          >
            <div className="flex items-start justify-between">
              <card.icon className="h-5 w-5 text-bronze" strokeWidth={1.5} />
              <ArrowUpRight className="h-4 w-4 text-muted/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </div>
            <p className="mt-5 font-serif text-4xl text-ink">{card.value}</p>
            <p className="mt-1 text-[0.66rem] uppercase tracking-[0.16em] text-muted">
              {card.label}
            </p>
            <p className="mt-2 text-xs text-muted">{card.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="border border-line bg-white xl:col-span-2">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-xl text-ink">Recent photographs</h2>
            <Link
              href="/admin/photos"
              className="text-[0.62rem] uppercase tracking-[0.18em] text-bronze-deep"
            >
              Manage
            </Link>
          </header>
          <div className="divide-y divide-line">
            {stats.recentPhotos.length ? (
              stats.recentPhotos.map((photo) => (
                <div key={photo.id} className="flex items-center gap-4 px-5 py-3">
                  <div className="h-12 w-16 shrink-0 overflow-hidden bg-cream">
                    {photo.thumb ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={photo.thumb}
                        alt={photo.title}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{photo.title}</p>
                    <p className="text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                      {photo.category?.name ?? "Uncategorised"}
                    </p>
                  </div>
                  <span
                    className={
                      "shrink-0 px-2 py-1 text-[0.58rem] uppercase tracking-[0.14em] " +
                      (photo.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-600")
                    }
                  >
                    {photo.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="px-5 py-8 text-sm text-muted">No photographs yet.</p>
            )}
          </div>
        </div>

        <div className="border border-line bg-white">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-serif text-xl text-ink">New inquiries</h2>
            <Link
              href="/admin/inquiries"
              className="text-[0.62rem] uppercase tracking-[0.18em] text-bronze-deep"
            >
              Open
            </Link>
          </header>
          <div className="divide-y divide-line">
            {stats.recentInquiries.length ? (
              stats.recentInquiries.map((inquiry) => (
                <Link
                  key={inquiry.id}
                  href="/admin/inquiries"
                  className="block px-5 py-3 hover:bg-cream/40"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-ink">{inquiry.name}</p>
                    <span
                      className={
                        "px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.12em] " +
                        (statusStyles[inquiry.status] ?? "bg-stone-100 text-stone-600")
                      }
                    >
                      {inquiry.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {inquiry.type} · {formatDate(inquiry.createdAt)}
                  </p>
                </Link>
              ))
            ) : (
              <p className="px-5 py-8 text-sm text-muted">The inbox is empty.</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 border border-line bg-white p-5">
          <HardDrive className="h-5 w-5 text-bronze" strokeWidth={1.5} />
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Media storage
            </p>
            <p className="mt-0.5 font-serif text-xl text-ink">
              {formatBytes(counts.storageBytes)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 border border-line bg-white p-5">
          <Star className="h-5 w-5 text-bronze" strokeWidth={1.5} />
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Featured
            </p>
            <p className="mt-0.5 font-serif text-xl text-ink">
              {counts.featuredPhotos} photographs
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 border border-line bg-white p-5">
          <Camera className="h-5 w-5 text-bronze" strokeWidth={1.5} />
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              Placeholders
            </p>
            <p className="mt-0.5 font-serif text-xl text-ink">
              {counts.placeholderPhotos} to replace
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

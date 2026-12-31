"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/50 focus:border-bronze";

export function Field({
  label,
  children,
  hint,
  className,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[0.62rem] uppercase tracking-[0.18em] text-muted">
        {label}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-[0.68rem] text-muted/80">{hint}</span> : null}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-bronze" : "bg-line",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-[22px]" : "translate-x-0.5",
          )}
        />
      </button>
      <span className="text-sm text-ink/80">{label}</span>
    </label>
  );
}

export function Button({
  children,
  variant = "primary",
  type = "button",
  onClick,
  disabled,
  className,
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[0.64rem] uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-ink text-paper hover:bg-bronze",
        variant === "secondary" && "border border-ink/20 text-ink hover:border-bronze hover:text-bronze-deep",
        variant === "danger" && "border border-red-200 text-red-700 hover:border-red-600 hover:bg-red-50",
        variant === "ghost" && "text-muted hover:text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className,
  title,
  description,
  actions,
}: {
  children?: ReactNode;
  className?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <section className={cn("border border-line bg-white", className)}>
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4 lg:px-6">
          <div>
            <h2 className="font-serif text-xl text-ink">{title}</h2>
            {description ? (
              <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
            ) : null}
          </div>
          {actions}
        </header>
      ) : null}
      <div className="p-5 lg:p-6">{children}</div>
    </section>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-obsidian/50 p-4 py-8 backdrop-blur-sm">
      <div
        className={cn(
          "relative w-full border border-line bg-paper shadow-xl",
          wide ? "max-w-4xl" : "max-w-2xl",
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-paper px-5 py-4">
          <h2 className="font-serif text-xl text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[0.62rem] uppercase tracking-[0.18em] text-muted hover:text-ink"
          >
            Close
          </button>
        </div>
        <div className="p-5 lg:p-6">{children}</div>
      </div>
    </div>
  );
}

export function Notice({
  kind = "error",
  children,
}: {
  kind?: "error" | "success" | "info";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mb-4 border px-4 py-3 text-sm",
        kind === "error" && "border-red-200 bg-red-50 text-red-700",
        kind === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
        kind === "info" && "border-line bg-cream/50 text-ink/70",
      )}
    >
      {children}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-12 text-sm text-muted">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-bronze" />
      {label}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        {eyebrow ? (
          <p className="text-[0.6rem] uppercase tracking-[0.22em] text-bronze-deep">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1.5 font-serif text-3xl text-ink lg:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Authenticity, ChapterStatus } from "@/lib/gate27/types";
import type { Mastery } from "@/lib/gate27/engine/analytics";

export function H1({ children, sub, actions }: { children: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-3 border-b border-border pb-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="type-h1">{children}</h1>
        {sub && <p className="type-body mt-1.5 max-w-3xl">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Section({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("space-y-3", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-card-foreground md:text-xl">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-border bg-card p-4 md:p-5", className)}>{children}</div>;
}

export function Stat({ label, value, hint, tone }: { label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: "good" | "warn" | "bad" }) {
  return (
    <div className="min-w-0">
      <p className="type-label">{label}</p>
      <p className={cn("mt-1 text-2xl font-extrabold tabular-nums text-card-foreground", tone === "good" && "text-emerald-400", tone === "warn" && "text-amber-400", tone === "bad" && "text-rose-400")}>{value}</p>
      {hint && <p className="type-metadata mt-0.5">{hint}</p>}
    </div>
  );
}

const btnBase = "inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50";

export function Btn({ children, onClick, variant = "primary", className, disabled, type, title }: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger"; className?: string; disabled?: boolean; type?: "button" | "submit"; title?: string;
}) {
  return (
    <button type={type ?? "button"} title={title} onClick={onClick} disabled={disabled} className={cn(btnBase,
      variant === "primary" && "bg-accent text-white hover:bg-accent-hover",
      variant === "secondary" && "border border-border bg-border/30 text-card-foreground hover:bg-border/60",
      variant === "ghost" && "text-gray-400 hover:bg-border/40 hover:text-card-foreground",
      variant === "danger" && "border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
      className)}>{children}</button>
  );
}

export function LinkBtn({ href, children, variant = "secondary", className }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" | "ghost"; className?: string }) {
  return (
    <Link href={href} className={cn(btnBase,
      variant === "primary" && "bg-accent text-white hover:bg-accent-hover",
      variant === "secondary" && "border border-border bg-border/30 text-card-foreground hover:bg-border/60",
      variant === "ghost" && "text-gray-400 hover:bg-border/40 hover:text-card-foreground", className)}>{children}</Link>
  );
}

export function Bar({ value, className, tone = "accent" }: { value: number; className?: string; tone?: "accent" | "good" | "warn" | "bad" }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-border/50", className)} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full",
        tone === "accent" && "bg-accent", tone === "good" && "bg-emerald-500", tone === "warn" && "bg-amber-500", tone === "bad" && "bg-rose-500")} style={{ width: `${v}%` }} />
    </div>
  );
}

export const STATUS_META: Record<ChapterStatus | "revision_due", { label: string; cls: string }> = {
  completed: { label: "Completed", cls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" },
  in_progress: { label: "In progress", cls: "border-sky-500/40 bg-sky-500/10 text-sky-300" },
  weak: { label: "Weak", cls: "border-rose-500/40 bg-rose-500/10 text-rose-300" },
  not_started: { label: "Not started", cls: "border-border bg-border/20 text-gray-400" },
  revision_due: { label: "Revision due", cls: "border-amber-500/40 bg-amber-500/10 text-amber-300" },
};

export function Pill({ children, className, title }: { children: React.ReactNode; className?: string; title?: string }) {
  return <span title={title} className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-bold", className)}>{children}</span>;
}

export function StatusPill({ status }: { status: ChapterStatus | "revision_due" }) {
  const m = STATUS_META[status];
  return <Pill className={m.cls}>{m.label}</Pill>;
}

export function TierPill({ tier }: { tier: "P0" | "P1" | "P2" }) {
  return <Pill className={tier === "P0" ? "border-rose-500/40 text-rose-300" : tier === "P1" ? "border-amber-500/40 text-amber-300" : "border-border text-gray-400"}>{tier}</Pill>;
}

export function MasteryPill({ m }: { m: Mastery }) {
  const cls = m === "Mastered" ? "border-emerald-500/40 text-emerald-300" : m === "Strong" ? "border-teal-500/40 text-teal-300" : m === "Practising" ? "border-sky-500/40 text-sky-300" : m === "Learning" ? "border-indigo-500/40 text-indigo-300" : "border-border text-gray-500";
  return <Pill className={cls}>{m}</Pill>;
}

export const AUTH_META: Record<Authenticity, { label: string; long: string; cls: string }> = {
  A: { label: "A · Official", long: "Official GATE question; answer from the official answer key", cls: "border-emerald-500/40 text-emerald-300" },
  B: { label: "B · Official Q, key unverified", long: "Official GATE question; answer key not verified from an official source", cls: "border-amber-500/40 text-amber-300" },
  C: { label: "C · Reconstructed", long: "Reconstructed question from a reliable source", cls: "border-orange-500/40 text-orange-300" },
  D: { label: "D · Practice (not a PYQ)", long: "Additional practice question written for this app — not a previous-year question", cls: "border-indigo-500/40 text-indigo-300" },
};

export function AuthPill({ a }: { a: Authenticity }) {
  return <Pill className={AUTH_META[a].cls} title={AUTH_META[a].long}>{AUTH_META[a].label}</Pill>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-gray-500">{children}</p>;
}

export function Select({ value, onChange, children, label, className }: { value: string; onChange: (v: string) => void; children: React.ReactNode; label: string; className?: string }) {
  return (
    <label className={cn("flex min-w-0 flex-col gap-1", className)}>
      <span className="type-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="min-h-[40px] rounded-xl border border-border bg-surface px-3 text-sm text-card-foreground">
        {children}
      </select>
    </label>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="type-label">{label}</span>
      {children}
    </label>
  );
}

export const inputCls = "min-h-[40px] w-full rounded-xl border border-border bg-surface px-3 text-sm text-card-foreground placeholder:text-gray-600";

export function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
    </div>
  );
}

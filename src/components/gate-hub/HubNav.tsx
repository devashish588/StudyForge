"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Map, Layers, BookOpen, Target, Timer, Repeat, Sigma, BarChart3, Library, Settings, Compass } from "lucide-react";
import { cn } from "@/lib/cn";
import { useHub } from "./HubProvider";

export const HUB_NAV = [
  { name: "Overview", href: "/gate-hub", icon: LayoutDashboard },
  { name: "My Roadmap", href: "/gate-hub/roadmap", icon: Map },
  { name: "Subjects", href: "/gate-hub/subjects", icon: Layers },
  { name: "Chapters", href: "/gate-hub/chapters", icon: BookOpen },
  { name: "PYQ Practice", href: "/gate-hub/practice", icon: Target },
  { name: "Mock Tests", href: "/gate-hub/mocks", icon: Timer },
  { name: "Revision", href: "/gate-hub/revision", icon: Repeat },
  { name: "Formula Book", href: "/gate-hub/formulas", icon: Sigma },
  { name: "Analytics", href: "/gate-hub/analytics", icon: BarChart3 },
  { name: "Exam Strategy", href: "/gate-hub/strategy", icon: Compass },
  { name: "Resources", href: "/gate-hub/resources", icon: Library },
  { name: "Settings", href: "/gate-hub/settings", icon: Settings },
];

export function HubNav() {
  const path = usePathname();
  return (
    <nav aria-label="GATE CSE Hub" className="no-print lg:sticky lg:top-4 lg:h-fit lg:w-52 lg:shrink-0">
      <p className="type-label mb-2 hidden px-3 lg:block">GATE CSE 2027</p>
      <ul className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:flex-col lg:overflow-visible">
        {HUB_NAV.map((n) => {
          const active = n.href === "/gate-hub" ? path === n.href : path === n.href || path.startsWith(n.href + "/");
          const Icon = n.icon;
          return (
            <li key={n.href} className="shrink-0">
              <Link href={n.href} aria-current={active ? "page" : undefined}
                className={cn("flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-accent/15 font-bold text-accent" : "text-gray-400 hover:bg-border/30 hover:text-card-foreground")}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden /> {n.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function HubBanner() {
  const { warning, saveError } = useHub();
  if (!warning && !saveError) return null;
  return (
    <div role="alert" className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">
      {warning ?? "Progress could not be saved to this browser's storage. Export a backup from Settings."}
    </div>
  );
}

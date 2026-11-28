import type { Metadata } from "next";
import { HubProvider } from "@/components/gate-hub/HubProvider";
import { HubNav, HubBanner } from "@/components/gate-hub/HubNav";

export const metadata: Metadata = {
  title: "GATE CSE Hub — StudyForge",
  description: "GATE 2027 CSE preparation: official syllabus tracker, PYQ practice, mocks, revision and analytics.",
};

export default function GateHubLayout({ children }: { children: React.ReactNode }) {
  return (
    <HubProvider>
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 pb-20 lg:flex-row">
        <HubNav />
        <div className="min-w-0 flex-1 space-y-8">
          <HubBanner />
          {children}
        </div>
      </div>
    </HubProvider>
  );
}

import type { Metadata } from "next";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const metadata: Metadata = {
  title: "Join the campus",
  description:
    "Create your Alig profile in under a minute: role, hall, department, batch and a custom sherwani avatar.",
};

export default function OnboardingPage() {
  return (
    <main>
      <OnboardingWizard />
    </main>
  );
}

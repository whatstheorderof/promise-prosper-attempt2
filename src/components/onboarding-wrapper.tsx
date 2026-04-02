"use client";

import dynamic from "next/dynamic";

const OnboardingTour = dynamic(
  () =>
    import("@/components/onboarding-tour").then((mod) => mod.OnboardingTour),
  { ssr: false }
);

export function OnboardingWrapper() {
  return <OnboardingTour />;
}

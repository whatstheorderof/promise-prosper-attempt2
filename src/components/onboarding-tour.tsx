"use client";

import { useState, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "@/hooks/use-convex-user";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, X } from "lucide-react";

const STEPS = [
  {
    title: "Welcome to PROMISE | PROSPER",
    description:
      "The UK's leading social value audit platform, built on The Heaven Company's 7-stage framework. We'll walk you through the key features to get you started.",
  },
  {
    title: "Your Dashboard",
    description:
      "Your dashboard gives you an at-a-glance overview of all your audits, clients, and key metrics. Track scores, RAG statuses, and progress across every engagement.",
  },
  {
    title: "Create Your First Audit",
    description:
      "Start by creating a new audit for an organisation. You'll enter their details, then work through guided questions across seven stages — each mapped to National TOMs and PPN 002.",
  },
  {
    title: "The 7-Stage Framework",
    description:
      "PROMISE | PROSPER covers: Promise, Reason, Obligations, Strategy, People & Proof, Engage, and Realism. Each stage evaluates a critical dimension of social value maturity with scores from 0 to 10.",
  },
  {
    title: "View Results & Export",
    description:
      "Once you've completed an audit, view detailed results with RAG breakdowns, stage-by-stage scores, and priority action items. Export polished PDF reports for your clients.",
  },
];

export function OnboardingTour() {
  const { user, userId } = useConvexUser();
  const updateProfile = useMutation(api.users.updateProfile);
  const [currentStep, setCurrentStep] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  const completeOnboarding = useCallback(async () => {
    if (!userId) return;
    setDismissed(true);
    await updateProfile({ userId, onboardingCompleted: true });
  }, [userId, updateProfile]);

  if (!user || user.onboardingCompleted || dismissed) return null;

  const step = STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-[#1A3358]/80 backdrop-blur-sm"
        aria-hidden
      />

      <div
        className="relative w-full max-w-lg rounded-2xl bg-[#1A3358] p-8 text-white shadow-2xl transition-all duration-300"
        role="dialog"
        aria-modal="true"
        aria-label="Onboarding tour"
      >
        {/* Close / Skip */}
        <button
          onClick={completeOnboarding}
          className="absolute right-4 top-4 rounded-full p-1 text-white/60 transition-colors hover:text-white"
          aria-label="Skip tour"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Logo */}
        <div className="mb-6 flex items-center justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#E8A020] text-2xl font-bold text-white shadow-lg">
            H
          </div>
        </div>

        {/* Step Content */}
        <div
          key={currentStep}
          className="animate-in fade-in duration-300"
        >
          <h2 className="text-center text-xl font-bold">{step.title}</h2>
          <p className="mt-3 text-center text-sm leading-relaxed text-white/80">
            {step.description}
          </p>
        </div>

        {/* Step Indicators */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentStep
                  ? "w-6 bg-[#E8A020]"
                  : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            className="text-white/70 hover:bg-white/10 hover:text-white"
            onClick={() => setCurrentStep((s) => s - 1)}
            disabled={isFirst}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {isLast ? (
            <Button
              className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
              onClick={completeOnboarding}
            >
              Get Started
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
              onClick={() => setCurrentStep((s) => s + 1)}
            >
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Skip link */}
        {!isLast && (
          <div className="mt-4 text-center">
            <button
              className="text-xs text-white/50 underline-offset-2 transition-colors hover:text-white/80 hover:underline"
              onClick={completeOnboarding}
            >
              Skip tour
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

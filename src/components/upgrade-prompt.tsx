"use client";

import Link from "next/link";
import { Lock, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface UpgradePromptProps {
  feature: string;
  description: string;
}

export function UpgradePrompt({ feature, description }: UpgradePromptProps) {
  return (
    <Card className="border-2 border-[#E8A020]/30 bg-[#E8A020]/5">
      <CardContent className="flex flex-col items-center p-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8A020]/10">
          <Lock className="h-7 w-7 text-[#E8A020]" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#1A3358]">
          Upgrade to Pro
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          You&apos;ve reached the limit for <strong>{feature}</strong> on your
          current plan. {description}
        </p>
        <Link href="/dashboard/billing">
          <Button className="mt-6 bg-[#E8A020] text-white hover:bg-[#D4911C]">
            Upgrade Now
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

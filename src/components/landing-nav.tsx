"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { LayoutDashboard } from "lucide-react";

export function LandingNav() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex items-center gap-3">
        <div className="h-8 w-16 animate-pulse rounded bg-white/10" />
        <div className="h-8 w-24 animate-pulse rounded bg-[#E8A020]/30" />
      </div>
    );
  }

  if (isSignedIn) {
    return (
      <div className="flex items-center gap-3">
        <Link href="/dashboard">
          <Button size="sm" variant="ghost" className="text-foreground">
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
        </Link>
        <Link href="/dashboard/audits/new">
          <Button size="sm" className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
            New Audit
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/sign-in">
        <Button variant="ghost" size="sm">
          Sign in
        </Button>
      </Link>
      <Link href="/sign-up">
        <Button size="sm" className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
          Get started
        </Button>
      </Link>
    </div>
  );
}

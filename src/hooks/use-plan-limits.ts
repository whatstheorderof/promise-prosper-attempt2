"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useConvexUser } from "./use-convex-user";

const PLAN_LIMITS = {
  free: { maxAudits: 3, maxClients: 5, evidenceUpload: false, aiFeatures: false },
  pro: { maxAudits: 50, maxClients: 100, evidenceUpload: true, aiFeatures: true },
  enterprise: { maxAudits: Infinity, maxClients: Infinity, evidenceUpload: true, aiFeatures: true },
};

export function usePlanLimits() {
  const { user, userId } = useConvexUser();
  const auditCount = useQuery(api.audits.countByUser, userId ? { userId } : "skip") as number | undefined;

  const plan = user?.plan ?? "free";
  const limits = PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS] ?? PLAN_LIMITS.free;

  return {
    plan,
    limits,
    auditCount: auditCount ?? 0,
    canCreateAudit: (auditCount ?? 0) < limits.maxAudits,
    auditsRemaining: Math.max(0, limits.maxAudits - (auditCount ?? 0)),
    isLoading: user === undefined || auditCount === undefined,
  };
}

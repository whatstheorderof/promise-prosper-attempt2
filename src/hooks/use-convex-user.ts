"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useEffect, useRef } from "react";
import type { Id } from "@convex/_generated/dataModel";

export function useConvexUser() {
  const { user: clerkUser, isLoaded: clerkLoaded } = useUser();
  const syncUser = useMutation(api.users.getOrCreate);
  const hasSynced = useRef(false);

  const clerkId = clerkUser?.id;
  const convexUser = useQuery(
    api.users.getByClerkId,
    clerkId ? { clerkId } : "skip"
  );

  useEffect(() => {
    if (!clerkUser || hasSynced.current) return;
    hasSynced.current = true;

    syncUser({
      clerkId: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
      name:
        clerkUser.fullName ??
        clerkUser.firstName ??
        clerkUser.primaryEmailAddress?.emailAddress ??
        "User",
      imageUrl: clerkUser.imageUrl,
    });
  }, [clerkUser, syncUser]);

  return {
    user: convexUser ?? null,
    userId: (convexUser?._id ?? null) as Id<"users"> | null,
    isLoading: !clerkLoaded || (!!clerkId && convexUser === undefined),
  };
}

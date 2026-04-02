import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const requestExport = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.insert("gdprRequests", {
      userId: args.userId,
      type: "export",
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const requestDeletion = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.insert("gdprRequests", {
      userId: args.userId,
      type: "deletion",
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const getRequests = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("gdprRequests")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const exportUserData = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    const audits = await ctx.db
      .query("audits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const organisations = await ctx.db
      .query("organisations")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const allResponses = [];
    const allStageScores = [];
    const allActionItems = [];

    for (const audit of audits) {
      const responses = await ctx.db
        .query("auditResponses")
        .withIndex("by_audit", (q) => q.eq("auditId", audit._id))
        .collect();
      allResponses.push(...responses);

      const scores = await ctx.db
        .query("auditStageScores")
        .withIndex("by_audit", (q) => q.eq("auditId", audit._id))
        .collect();
      allStageScores.push(...scores);

      const actions = await ctx.db
        .query("actionItems")
        .withIndex("by_audit", (q) => q.eq("auditId", audit._id))
        .collect();
      allActionItems.push(...actions);
    }

    return {
      user,
      organisations,
      audits,
      responses: allResponses,
      stageScores: allStageScores,
      actionItems: allActionItems,
      exportedAt: Date.now(),
    };
  },
});

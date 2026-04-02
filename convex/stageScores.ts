import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const upsert = mutation({
  args: {
    auditId: v.id("audits"),
    stageKey: v.string(),
    stageName: v.string(),
    score: v.number(),
    rag: v.union(v.literal("red"), v.literal("amber"), v.literal("green")),
    keyStrength: v.optional(v.string()),
    keyWeakness: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("auditStageScores")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .filter((q) => q.eq(q.field("stageKey"), args.stageKey))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        score: args.score,
        rag: args.rag,
        keyStrength: args.keyStrength,
        keyWeakness: args.keyWeakness,
      });
      return existing._id;
    }

    return await ctx.db.insert("auditStageScores", args);
  },
});

export const getByAudit = query({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("auditStageScores")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
  },
});

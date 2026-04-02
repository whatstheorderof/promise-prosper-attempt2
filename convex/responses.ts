import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const upsert = mutation({
  args: {
    auditId: v.id("audits"),
    stageKey: v.string(),
    questionId: v.string(),
    score: v.optional(v.number()),
    rag: v.optional(v.union(v.literal("red"), v.literal("amber"), v.literal("green"))),
    response: v.optional(v.string()),
    evidence: v.optional(v.string()),
    notes: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("high"), v.literal("medium"), v.literal("low"))),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("auditResponses")
      .withIndex("by_audit_stage", (q) =>
        q.eq("auditId", args.auditId).eq("stageKey", args.stageKey)
      )
      .filter((q) => q.eq(q.field("questionId"), args.questionId))
      .unique();

    if (existing) {
      const updates = Object.fromEntries(
        Object.entries(args).filter(([key, val]) => key !== "auditId" && key !== "stageKey" && key !== "questionId" && val !== undefined)
      );
      await ctx.db.patch(existing._id, updates);
      return existing._id;
    }

    return await ctx.db.insert("auditResponses", args);
  },
});

export const getByAudit = query({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("auditResponses")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
  },
});

export const getByAuditStage = query({
  args: {
    auditId: v.id("audits"),
    stageKey: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("auditResponses")
      .withIndex("by_audit_stage", (q) =>
        q.eq("auditId", args.auditId).eq("stageKey", args.stageKey)
      )
      .collect();
  },
});

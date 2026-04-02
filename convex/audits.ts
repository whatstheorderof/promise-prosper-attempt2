import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    organisationId: v.optional(v.id("organisations")),
    organisationName: v.string(),
    contactName: v.string(),
    contactEmail: v.optional(v.string()),
    contactTitle: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    let version = 1;
    if (args.organisationId) {
      const existing = await ctx.db
        .query("audits")
        .withIndex("by_organisation", (q) =>
          q.eq("organisationId", args.organisationId)
        )
        .collect();
      version = existing.length + 1;
    }

    return await ctx.db.insert("audits", {
      userId: args.userId,
      organisationId: args.organisationId,
      organisationName: args.organisationName,
      contactName: args.contactName,
      contactEmail: args.contactEmail,
      contactTitle: args.contactTitle,
      status: "draft",
      version,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const clone = mutation({
  args: {
    auditId: v.id("audits"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const source = await ctx.db.get(args.auditId);
    if (!source) throw new Error("Source audit not found");

    const now = Date.now();

    let version = 1;
    if (source.organisationId) {
      const existing = await ctx.db
        .query("audits")
        .withIndex("by_organisation", (q) =>
          q.eq("organisationId", source.organisationId)
        )
        .collect();
      version = existing.length + 1;
    }

    const newAuditId = await ctx.db.insert("audits", {
      userId: args.userId,
      organisationId: source.organisationId,
      organisationName: source.organisationName,
      contactName: source.contactName,
      contactEmail: source.contactEmail,
      contactTitle: source.contactTitle,
      status: "draft",
      version,
      previousAuditId: args.auditId,
      createdAt: now,
      updatedAt: now,
    });

    const responses = await ctx.db
      .query("auditResponses")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();

    for (const r of responses) {
      await ctx.db.insert("auditResponses", {
        auditId: newAuditId,
        stageKey: r.stageKey,
        questionId: r.questionId,
        score: r.score,
        rag: r.rag,
        response: r.response,
        evidence: r.evidence,
        notes: r.notes,
        priority: r.priority,
      });
    }

    return newAuditId;
  },
});

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("audits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const getById = query({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.auditId);
  },
});

export const getVersionHistory = query({
  args: { organisationId: v.id("organisations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("audits")
      .withIndex("by_organisation", (q) =>
        q.eq("organisationId", args.organisationId)
      )
      .order("desc")
      .collect();
  },
});

export const updateStatus = mutation({
  args: {
    auditId: v.id("audits"),
    status: v.union(
      v.literal("draft"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("archived")
    ),
  },
  handler: async (ctx, args) => {
    const updates: Record<string, unknown> = {
      status: args.status,
      updatedAt: Date.now(),
    };
    if (args.status === "completed") {
      updates.completedAt = Date.now();
      updates.locked = true;
    }
    await ctx.db.patch(args.auditId, updates);
  },
});

export const toggleLock = mutation({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    const audit = await ctx.db.get(args.auditId);
    if (audit) {
      await ctx.db.patch(args.auditId, {
        locked: !audit.locked,
        updatedAt: Date.now(),
      });
    }
  },
});

export const updateScores = mutation({
  args: {
    auditId: v.id("audits"),
    overallScore: v.number(),
    overallRag: v.union(
      v.literal("red"),
      v.literal("amber"),
      v.literal("green"),
      v.literal("outstanding")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.auditId, {
      overallScore: args.overallScore,
      overallRag: args.overallRag,
      updatedAt: Date.now(),
    });
  },
});

export const countByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const audits = await ctx.db
      .query("audits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    return audits.length;
  },
});

export const remove = mutation({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    const responses = await ctx.db
      .query("auditResponses")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
    for (const r of responses) {
      await ctx.db.delete(r._id);
    }

    const stageScores = await ctx.db
      .query("auditStageScores")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
    for (const s of stageScores) {
      await ctx.db.delete(s._id);
    }

    const actions = await ctx.db
      .query("actionItems")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
    for (const a of actions) {
      await ctx.db.delete(a._id);
    }

    const evidence = await ctx.db
      .query("evidenceFiles")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
    for (const e of evidence) {
      await ctx.storage.delete(e.storageId);
      await ctx.db.delete(e._id);
    }

    await ctx.db.delete(args.auditId);
  },
});

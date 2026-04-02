import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const saveFile = mutation({
  args: {
    userId: v.id("users"),
    auditId: v.id("audits"),
    questionId: v.optional(v.string()),
    organisationId: v.optional(v.id("organisations")),
    storageId: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    fileSize: v.number(),
  },
  handler: async (ctx, args) => {
    const url = await ctx.storage.getUrl(args.storageId);
    return await ctx.db.insert("evidenceFiles", {
      ...args,
      url: url ?? undefined,
      createdAt: Date.now(),
    });
  },
});

export const getByAudit = query({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("evidenceFiles")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
  },
});

export const getByQuestion = query({
  args: {
    auditId: v.id("audits"),
    questionId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("evidenceFiles")
      .withIndex("by_question", (q) =>
        q.eq("auditId", args.auditId).eq("questionId", args.questionId)
      )
      .collect();
  },
});

export const remove = mutation({
  args: { fileId: v.id("evidenceFiles") },
  handler: async (ctx, args) => {
    const file = await ctx.db.get(args.fileId);
    if (file) {
      await ctx.storage.delete(file.storageId);
      await ctx.db.delete(args.fileId);
    }
  },
});

import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    sector: v.optional(v.string()),
    size: v.optional(v.string()),
    website: v.optional(v.string()),
    address: v.optional(v.string()),
    notes: v.optional(v.string()),
    contacts: v.optional(
      v.array(
        v.object({
          name: v.string(),
          email: v.optional(v.string()),
          title: v.optional(v.string()),
          phone: v.optional(v.string()),
          isPrimary: v.boolean(),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("organisations", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("organisations")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const getById = query({
  args: { organisationId: v.id("organisations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.organisationId);
  },
});

export const update = mutation({
  args: {
    organisationId: v.id("organisations"),
    name: v.optional(v.string()),
    sector: v.optional(v.string()),
    size: v.optional(v.string()),
    website: v.optional(v.string()),
    address: v.optional(v.string()),
    notes: v.optional(v.string()),
    contacts: v.optional(
      v.array(
        v.object({
          name: v.string(),
          email: v.optional(v.string()),
          title: v.optional(v.string()),
          phone: v.optional(v.string()),
          isPrimary: v.boolean(),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const { organisationId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, val]) => val !== undefined)
    );
    await ctx.db.patch(organisationId, {
      ...filtered,
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { organisationId: v.id("organisations") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.organisationId);
  },
});

export const getAudits = query({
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

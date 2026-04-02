import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    auditId: v.id("audits"),
    action: v.string(),
    stageArea: v.string(),
    frameworkLink: v.string(),
    owner: v.optional(v.string()),
    deadline: v.optional(v.string()),
    rag: v.union(v.literal("red"), v.literal("amber"), v.literal("green")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("actionItems", {
      ...args,
      completed: false,
    });
  },
});

export const getByAudit = query({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("actionItems")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();
  },
});

export const toggleComplete = mutation({
  args: { actionId: v.id("actionItems") },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.actionId);
    if (item) {
      await ctx.db.patch(args.actionId, { completed: !item.completed });
    }
  },
});

export const update = mutation({
  args: {
    actionId: v.id("actionItems"),
    action: v.optional(v.string()),
    owner: v.optional(v.string()),
    deadline: v.optional(v.string()),
    rag: v.optional(v.union(v.literal("red"), v.literal("amber"), v.literal("green"))),
    status: v.optional(
      v.union(
        v.literal("not_started"),
        v.literal("in_progress"),
        v.literal("complete")
      )
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { actionId, ...updates } = args;
    const filtered = Object.fromEntries(
      Object.entries(updates).filter(([, val]) => val !== undefined)
    );
    await ctx.db.patch(actionId, filtered);
  },
});

export const remove = mutation({
  args: { actionId: v.id("actionItems") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.actionId);
  },
});

const STAGE_RECOMMENDATIONS: Record<
  string,
  Array<{ action: string; frameworkLink: string }>
> = {
  promise: [
    {
      action:
        "Formalise ESG commitments in writing and communicate to all staff",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
    {
      action: "Publish social value commitments on website and tender documents",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
  ],
  reason: [
    {
      action: "Build a documented business case with quantified ROI",
      frameworkLink: "TOMS Economy & Innovation / O8 Innovation",
    },
    {
      action: "Define measurable success criteria for social value delivery",
      frameworkLink: "TOMS Economy / O1 Fair Work",
    },
  ],
  obligations: [
    {
      action:
        "Conduct full DEI and legal compliance audit (Equality Act, Modern Slavery Act)",
      frameworkLink: "TOMS Work / O1 Fair Work / O5 Disadvantaged Groups",
    },
    {
      action: "Implement gender and ethnicity pay gap monitoring and reporting",
      frameworkLink: "TOMS Work / O1 Fair Work",
    },
  ],
  strategy: [
    {
      action: "Write a Social Value Strategy with SMART targets and timescales",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
    {
      action:
        "Establish governance structures to oversee social value delivery",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
  ],
  "people-proof": [
    {
      action: "Appoint a named Social Value / ESG Lead",
      frameworkLink: "TOMS Work / O1 MACs",
    },
    {
      action: "Implement a data capture system for social value evidence",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
  ],
  engage: [
    {
      action: "Develop a formal stakeholder engagement plan",
      frameworkLink: "TOMS Community / O7 Community Integration",
    },
    {
      action: "Map supply chain against social value and DEI criteria",
      frameworkLink: "TOMS Economy / O2 Diverse Supply Chains",
    },
  ],
  realism: [
    {
      action:
        "Set realistic delivery milestones with named owners and review dates",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
    {
      action:
        "Start evidencing and reporting social value activity using TOMS proxy values",
      frameworkLink: "All TOMS Themes / All PPN 002 Outcomes",
    },
  ],
};

export const generateForAudit = mutation({
  args: { auditId: v.id("audits") },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("actionItems")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();

    if (existing.length > 0) return existing.length;

    const stageScores = await ctx.db
      .query("auditStageScores")
      .withIndex("by_audit", (q) => q.eq("auditId", args.auditId))
      .collect();

    let created = 0;
    for (const ss of stageScores) {
      const recommendations = STAGE_RECOMMENDATIONS[ss.stageKey];
      if (!recommendations) continue;

      const rag: "red" | "amber" | "green" =
        ss.score <= 5 ? "red" : ss.score <= 7 ? "amber" : "green";

      if (ss.score > 7) continue;

      const count = ss.score <= 5 ? 2 : 1;
      for (let i = 0; i < Math.min(count, recommendations.length); i++) {
        await ctx.db.insert("actionItems", {
          auditId: args.auditId,
          action: recommendations[i].action,
          stageArea: ss.stageName,
          frameworkLink: recommendations[i].frameworkLink,
          rag,
          completed: false,
        });
        created++;
      }
    }

    return created;
  },
});

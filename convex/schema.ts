import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    organisation: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("auditor"), v.literal("viewer")),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    createdAt: v.number(),
    onboardingCompleted: v.optional(v.boolean()),
    gdprConsentAt: v.optional(v.number()),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

  organisations: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_name", ["name"]),

  audits: defineTable({
    userId: v.id("users"),
    organisationId: v.optional(v.id("organisations")),
    organisationName: v.string(),
    contactName: v.string(),
    contactEmail: v.optional(v.string()),
    contactTitle: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("archived")
    ),
    overallScore: v.optional(v.number()),
    overallRag: v.optional(
      v.union(
        v.literal("red"),
        v.literal("amber"),
        v.literal("green"),
        v.literal("outstanding")
      )
    ),
    version: v.optional(v.number()),
    previousAuditId: v.optional(v.id("audits")),
    locked: v.optional(v.boolean()),
    completedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_user_status", ["userId", "status"])
    .index("by_organisation", ["organisationId"]),

  auditResponses: defineTable({
    auditId: v.id("audits"),
    stageKey: v.string(),
    questionId: v.string(),
    score: v.optional(v.number()),
    rag: v.optional(
      v.union(v.literal("red"), v.literal("amber"), v.literal("green"))
    ),
    response: v.optional(v.string()),
    evidence: v.optional(v.string()),
    notes: v.optional(v.string()),
    priority: v.optional(
      v.union(v.literal("high"), v.literal("medium"), v.literal("low"))
    ),
    evidenceFileIds: v.optional(v.array(v.string())),
  })
    .index("by_audit", ["auditId"])
    .index("by_audit_stage", ["auditId", "stageKey"]),

  auditStageScores: defineTable({
    auditId: v.id("audits"),
    stageKey: v.string(),
    stageName: v.string(),
    score: v.number(),
    rag: v.union(v.literal("red"), v.literal("amber"), v.literal("green")),
    keyStrength: v.optional(v.string()),
    keyWeakness: v.optional(v.string()),
  }).index("by_audit", ["auditId"]),

  actionItems: defineTable({
    auditId: v.id("audits"),
    action: v.string(),
    stageArea: v.string(),
    frameworkLink: v.string(),
    owner: v.optional(v.string()),
    ownerEmail: v.optional(v.string()),
    deadline: v.optional(v.string()),
    rag: v.union(v.literal("red"), v.literal("amber"), v.literal("green")),
    completed: v.boolean(),
    status: v.optional(
      v.union(
        v.literal("not_started"),
        v.literal("in_progress"),
        v.literal("complete")
      )
    ),
    notes: v.optional(v.string()),
    sortOrder: v.optional(v.number()),
  }).index("by_audit", ["auditId"]),

  evidenceFiles: defineTable({
    userId: v.id("users"),
    auditId: v.id("audits"),
    questionId: v.optional(v.string()),
    organisationId: v.optional(v.id("organisations")),
    storageId: v.string(),
    fileName: v.string(),
    fileType: v.string(),
    fileSize: v.number(),
    url: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_audit", ["auditId"])
    .index("by_question", ["auditId", "questionId"])
    .index("by_organisation", ["organisationId"]),

  gdprRequests: defineTable({
    userId: v.id("users"),
    type: v.union(v.literal("export"), v.literal("deletion")),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed")
    ),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  }).index("by_user", ["userId"]),
});

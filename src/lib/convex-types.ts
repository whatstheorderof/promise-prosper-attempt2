/**
 * Shared TypeScript interfaces for Convex document types.
 * These serve as type helpers while using stub-generated Convex types.
 * Once `npx convex dev` generates real types, these can be replaced
 * with types from `convex/_generated/dataModel`.
 */

export interface AuditDoc {
  _id: string;
  userId: string;
  organisationId?: string;
  organisationName: string;
  contactName: string;
  contactEmail?: string;
  contactTitle?: string;
  status: "draft" | "in_progress" | "completed" | "archived";
  overallScore?: number;
  overallRag?: "red" | "amber" | "green" | "outstanding";
  version?: number;
  previousAuditId?: string;
  locked?: boolean;
  completedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface ResponseDoc {
  _id: string;
  auditId: string;
  stageKey: string;
  questionId: string;
  score?: number;
  rag?: "red" | "amber" | "green";
  response?: string;
  evidence?: string;
  notes?: string;
  priority?: "high" | "medium" | "low";
  evidenceFileIds?: string[];
}

export interface StageScoreDoc {
  _id: string;
  auditId: string;
  stageKey: string;
  stageName: string;
  score: number;
  rag: "red" | "amber" | "green";
  keyStrength?: string;
  keyWeakness?: string;
}

export interface ActionItemDoc {
  _id: string;
  auditId: string;
  action: string;
  stageArea: string;
  frameworkLink: string;
  owner?: string;
  ownerEmail?: string;
  deadline?: string;
  rag: "red" | "amber" | "green";
  completed: boolean;
  status?: "not_started" | "in_progress" | "complete";
  notes?: string;
  sortOrder?: number;
}

export interface UserDoc {
  _id: string;
  clerkId: string;
  email: string;
  name: string;
  imageUrl?: string;
  organisation?: string;
  role: "admin" | "auditor" | "viewer";
  plan: "free" | "pro" | "enterprise";
  createdAt: number;
  onboardingCompleted?: boolean;
  gdprConsentAt?: number;
}

export interface OrganisationDoc {
  _id: string;
  userId: string;
  name: string;
  sector?: string;
  size?: string;
  website?: string;
  address?: string;
  notes?: string;
  contacts?: Array<{
    name: string;
    email?: string;
    title?: string;
    phone?: string;
    isPrimary: boolean;
  }>;
  createdAt: number;
  updatedAt: number;
}

export interface EvidenceFileDoc {
  _id: string;
  userId: string;
  auditId: string;
  questionId?: string;
  organisationId?: string;
  storageId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  url?: string;
  createdAt: number;
}

export interface GdprRequestDoc {
  _id: string;
  userId: string;
  type: "export" | "deletion";
  status: "pending" | "processing" | "completed";
  createdAt: number;
  completedAt?: number;
}

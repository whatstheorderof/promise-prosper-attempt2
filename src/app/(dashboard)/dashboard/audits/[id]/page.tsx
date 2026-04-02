"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  ArrowLeft,
  ArrowRight,
  Save,
  CheckCircle2,
  Info,
  BarChart3,
  Loader2,
  Cloud,
  CloudOff,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AUDIT_STAGES,
  getQuestionRAG,
  getScoreInterpretation,
} from "@/lib/audit-data";
import type { RAGStatus } from "@/lib/audit-data";
import type { AuditDoc, ResponseDoc } from "@/lib/convex-types";
import { useConvexUser } from "@/hooks/use-convex-user";
import { EvidenceUpload } from "@/components/evidence-upload";

interface ResponseData {
  score: number | null;
  response: string;
  evidence: string;
  notes: string;
}

const ragDotColors: Record<RAGStatus, string> = {
  red: "bg-red-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
};

const ragBorderColors: Record<RAGStatus, string> = {
  red: "border-l-red-500",
  amber: "border-l-amber-500",
  green: "border-l-green-500",
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

export default function AuditDetailPage() {
  const router = useRouter();
  const params = useParams();
  const auditId = params.id as Id<"audits">;

  const { userId } = useConvexUser();

  const audit = useQuery(api.audits.getById, { auditId }) as AuditDoc | null | undefined;
  const savedResponses = useQuery(api.responses.getByAudit, { auditId }) as ResponseDoc[] | undefined;

  const upsertResponse = useMutation(api.responses.upsert);
  const upsertStageScore = useMutation(api.stageScores.upsert);
  const updateStatus = useMutation(api.audits.updateStatus);
  const updateScores = useMutation(api.audits.updateScores);
  const generateActions = useMutation(api.actionItems.generateForAudit);

  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, ResponseData>>({});
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [isCompleting, setIsCompleting] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Set<string>>(new Set());

  // Hydrate local state from Convex on first load
  useEffect(() => {
    if (savedResponses && !hydrated) {
      const loaded: Record<string, ResponseData> = {};
      for (const r of savedResponses) {
        loaded[r.questionId] = {
          score: r.score ?? null,
          response: r.response ?? "",
          evidence: r.evidence ?? "",
          notes: r.notes ?? "",
        };
      }
      setResponses(loaded);
      setHydrated(true);
    }
  }, [savedResponses, hydrated]);

  const activeStage = AUDIT_STAGES[activeStageIndex];
  const totalQuestions = AUDIT_STAGES.reduce(
    (sum, s) => sum + s.questions.length,
    0
  );
  const answeredQuestions = Object.values(responses).filter(
    (r) => r.score !== null
  ).length;
  const progressPercent = (answeredQuestions / totalQuestions) * 100;

  const getResponse = useCallback(
    (questionId: string): ResponseData => {
      return (
        responses[questionId] ?? {
          score: null,
          response: "",
          evidence: "",
          notes: "",
        }
      );
    },
    [responses]
  );

  const saveToConvex = useCallback(
    async (questionId: string, data: ResponseData) => {
      const question = AUDIT_STAGES.flatMap((s) => s.questions).find(
        (q) => q.id === questionId
      );
      if (!question) return;

      try {
        setSaveStatus("saving");
        await upsertResponse({
          auditId,
          stageKey: question.stageKey,
          questionId,
          score: data.score ?? undefined,
          rag: data.score !== null ? getQuestionRAG(data.score) : undefined,
          response: data.response || undefined,
          evidence: data.evidence || undefined,
          notes: data.notes || undefined,
        });
        pendingRef.current.delete(questionId);
        if (pendingRef.current.size === 0) {
          setSaveStatus("saved");
          setTimeout(() => setSaveStatus((s) => (s === "saved" ? "idle" : s)), 2000);
        }
      } catch {
        setSaveStatus("error");
      }
    },
    [auditId, upsertResponse]
  );

  const scheduleSave = useCallback(
    (questionId: string, data: ResponseData) => {
      pendingRef.current.add(questionId);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveToConvex(questionId, data);
      }, 800);
    },
    [saveToConvex]
  );

  const updateResponse = useCallback(
    (questionId: string, updates: Partial<ResponseData>) => {
      setResponses((prev) => {
        const current = prev[questionId] ?? {
          score: null,
          response: "",
          evidence: "",
          notes: "",
        };
        const updated = { ...current, ...updates };
        scheduleSave(questionId, updated);
        return { ...prev, [questionId]: updated };
      });
    },
    [scheduleSave]
  );

  const stageScore = (stageKey: string): number | null => {
    const stageQuestions = AUDIT_STAGES.find(
      (s) => s.key === stageKey
    )?.questions;
    if (!stageQuestions) return null;
    const scores = stageQuestions
      .map((q) => responses[q.id]?.score)
      .filter((s): s is number => s !== null && s !== undefined);
    if (scores.length === 0) return null;
    return Math.round(
      (scores.reduce((a, b) => a + b, 0) / stageQuestions.length) * 10
    ) / 10;
  };

  const computeOverallScore = (): number => {
    let totalScore = 0;
    let maxPossible = 0;
    for (const stage of AUDIT_STAGES) {
      maxPossible += stage.questions.length * 10;
      for (const q of stage.questions) {
        const score = responses[q.id]?.score;
        if (score !== null && score !== undefined) {
          totalScore += score;
        }
      }
    }
    if (maxPossible === 0) return 0;
    return Math.round((totalScore / maxPossible) * 100 * 10) / 10;
  };

  const flushAllSaves = async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setSaveStatus("saving");
    const promises: Promise<void>[] = [];
    for (const stage of AUDIT_STAGES) {
      for (const q of stage.questions) {
        const data = responses[q.id];
        if (data && (data.score !== null || data.response || data.notes)) {
          promises.push(
            upsertResponse({
              auditId,
              stageKey: q.stageKey,
              questionId: q.id,
              score: data.score ?? undefined,
              rag: data.score !== null ? getQuestionRAG(data.score) : undefined,
              response: data.response || undefined,
              evidence: data.evidence || undefined,
              notes: data.notes || undefined,
            }).then(() => {}),
          );
        }
      }
    }
    await Promise.all(promises);
    pendingRef.current.clear();
    setSaveStatus("saved");
    setTimeout(() => setSaveStatus((s) => (s === "saved" ? "idle" : s)), 2000);
  };

  const handleSaveDraft = async () => {
    await flushAllSaves();
    if (audit?.status === "draft") {
      await updateStatus({ auditId, status: "in_progress" });
    }
  };

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      await flushAllSaves();

      for (const stage of AUDIT_STAGES) {
        const scores = stage.questions
          .map((q) => responses[q.id]?.score)
          .filter((s): s is number => s !== null && s !== undefined);
        const avg =
          scores.length > 0
            ? Math.round(
                (scores.reduce((a, b) => a + b, 0) / stage.questions.length) *
                  10
              ) / 10
            : 0;
        const rag = getQuestionRAG(avg);

        await upsertStageScore({
          auditId,
          stageKey: stage.key,
          stageName: stage.name,
          score: avg,
          rag,
        });
      }

      const overall = computeOverallScore();
      const overallRag: "red" | "amber" | "green" | "outstanding" =
        overall >= 91 ? "outstanding" : overall >= 76 ? "green" : overall >= 31 ? "amber" : "red";

      await updateScores({ auditId, overallScore: overall, overallRag });
      await generateActions({ auditId });
      await updateStatus({ auditId, status: "completed" });

      router.push(`/dashboard/audits/${auditId}/results`);
    } catch (error) {
      console.error("Failed to complete audit:", error);
      setIsCompleting(false);
    }
  };

  if (audit === undefined || savedResponses === undefined) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (audit === null) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-medium">Audit not found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          This audit may have been deleted.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/dashboard/audits")}
        >
          Back to Audits
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/audits")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {audit.organisationName}
            </h1>
            <p className="text-sm text-muted-foreground">
              PROMISE | PROSPER 7-Stage Assessment
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Save Status */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            {saveStatus === "saving" && (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                Saving...
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <Cloud className="h-3 w-3 text-green-500" />
                Saved
              </>
            )}
            {saveStatus === "error" && (
              <>
                <CloudOff className="h-3 w-3 text-red-500" />
                Error saving
              </>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            disabled={saveStatus === "saving"}
          >
            <Save className="mr-2 h-3 w-3" />
            Save Draft
          </Button>
          <Button
            size="sm"
            className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
            onClick={handleComplete}
            disabled={isCompleting}
          >
            {isCompleting ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                Completing...
              </>
            ) : (
              <>
                <BarChart3 className="mr-2 h-3 w-3" />
                Complete & View Results
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {answeredQuestions} of {totalQuestions} questions answered
            </span>
            <span className="font-medium">
              {Math.round(progressPercent)}% complete
            </span>
          </div>
          <Progress value={progressPercent} className="mt-2 h-2" />
          {computeOverallScore() > 0 && (
            <div className="mt-2 flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Current score:</span>
              <span className="font-bold">{computeOverallScore()}/100</span>
              <div
                className={`h-2 w-2 rounded-full ${ragDotColors[getScoreInterpretation(computeOverallScore()).rag]}`}
              />
              <span className="text-muted-foreground">
                ({getScoreInterpretation(computeOverallScore()).label})
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stage Navigation */}
      <div className="flex gap-1 overflow-x-auto pb-2">
        {AUDIT_STAGES.map((stage, i) => {
          const score = stageScore(stage.key);
          const isActive = i === activeStageIndex;
          return (
            <button
              key={stage.key}
              onClick={() => setActiveStageIndex(i)}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all ${
                isActive
                  ? "border-[#1A3358] bg-[#1A3358] text-white"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              <span className="font-bold">{stage.letter}</span>
              <span className="hidden sm:inline">{stage.name}</span>
              {score !== null && (
                <div
                  className={`ml-1 h-2 w-2 rounded-full ${ragDotColors[getQuestionRAG(score)]}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Stage */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Questions */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                      style={{
                        backgroundColor:
                          activeStageIndex === 6 ? "#E8A020" : "#1A3358",
                      }}
                    >
                      {activeStage.letter}
                    </span>
                    Stage {activeStageIndex + 1}: {activeStage.name}
                  </CardTitle>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {activeStage.description}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {activeStage.questions.map((question, qi) => {
                const resp = getResponse(question.id);
                const qRag =
                  resp.score !== null ? getQuestionRAG(resp.score) : null;

                return (
                  <div
                    key={question.id}
                    className={`rounded-lg border p-5 transition-all ${
                      qRag ? `border-l-4 ${ragBorderColors[qRag]}` : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 text-xs font-medium text-muted-foreground">
                            Q{qi + 1}
                          </span>
                          <p className="font-medium">{question.text}</p>
                          {question.helpText && (
                            <Tooltip>
                              <TooltipTrigger>
                                <Info className="h-4 w-4 shrink-0 text-muted-foreground" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                {question.helpText}
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1">
                          {(question.ppnPolicyTags ?? ["PPN 002"]).map((policy) => (
                            <Badge
                              key={policy}
                              variant="outline"
                              className="text-[10px] border-blue-200 text-blue-900"
                            >
                              {policy}
                            </Badge>
                          ))}
                          {question.tomsTheme.map((t) => (
                            <Badge
                              key={t}
                              variant="secondary"
                              className="text-[10px]"
                            >
                              TOMS: {t.toUpperCase()}
                            </Badge>
                          ))}
                          {question.ppn002Outcome.slice(0, 3).map((o) => (
                            <Badge
                              key={o}
                              variant="outline"
                              className="text-[10px]"
                            >
                              PPN 002 Outcome: {o}
                            </Badge>
                          ))}
                          {question.ppn002Outcome.length > 3 && (
                            <Badge variant="outline" className="text-[10px]">
                              +{question.ppn002Outcome.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Score Selector */}
                      <div className="flex flex-col items-center gap-1">
                        <Label className="text-xs text-muted-foreground">
                          Score
                        </Label>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                            <button
                              key={n}
                              onClick={() =>
                                updateResponse(question.id, { score: n })
                              }
                              className={`flex h-7 w-7 items-center justify-center rounded text-xs font-medium transition-all ${
                                resp.score === n
                                  ? n <= 5
                                    ? "bg-red-500 text-white"
                                    : n <= 7
                                      ? "bg-amber-500 text-white"
                                      : "bg-green-500 text-white"
                                  : "bg-muted hover:bg-muted-foreground/10"
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                        {resp.score !== null && (
                          <span className="text-xs font-medium">
                            {resp.score}/10
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Response Fields */}
                    <div className="mt-4 space-y-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">
                          Response / Evidence
                        </Label>
                        <Textarea
                          placeholder="Describe your current activities, evidence and commitments..."
                          value={resp.response}
                          onChange={(e) =>
                            updateResponse(question.id, {
                              response: e.target.value,
                            })
                          }
                          rows={2}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">
                          Notes
                        </Label>
                        <Textarea
                          placeholder="Additional notes or priority actions..."
                          value={resp.notes}
                          onChange={(e) =>
                            updateResponse(question.id, {
                              notes: e.target.value,
                            })
                          }
                          rows={1}
                          className="mt-1"
                        />
                      </div>
                      {userId && (
                        <div>
                          <Label className="text-xs text-muted-foreground">Evidence Files</Label>
                          <div className="mt-1">
                            <EvidenceUpload userId={userId} auditId={auditId} questionId={question.id} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Stage Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() =>
                setActiveStageIndex(Math.max(0, activeStageIndex - 1))
              }
              disabled={activeStageIndex === 0}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous Stage
            </Button>
            {activeStageIndex < AUDIT_STAGES.length - 1 ? (
              <Button
                onClick={() => setActiveStageIndex(activeStageIndex + 1)}
                className="bg-[#1A3358] text-white hover:bg-[#1A3358]/90"
              >
                Next Stage
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
                disabled={isCompleting}
              >
                {isCompleting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                )}
                Complete & View Results
              </Button>
            )}
          </div>
        </div>

        {/* Sidebar - Stage Info */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Framework Alignment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-medium text-[#1A3358]">TOMS Alignment</p>
                <p className="mt-1 text-muted-foreground">
                  {activeStage.tomsAlignment}
                </p>
              </div>
              <div>
                <p className="font-medium text-[#1A3358]">PPN 002 Alignment</p>
                <p className="mt-1 text-muted-foreground">
                  {activeStage.ppn002Alignment}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Stage Scores</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {AUDIT_STAGES.map((stage, i) => {
                  const score = stageScore(stage.key);
                  return (
                    <button
                      key={stage.key}
                      onClick={() => setActiveStageIndex(i)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                        i === activeStageIndex
                          ? "bg-muted font-medium"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <span>
                        {stage.letter}. {stage.name}
                      </span>
                      <div className="flex items-center gap-2">
                        {score !== null ? (
                          <>
                            <span className="text-xs">{score}/10</span>
                            <div
                              className={`h-2 w-2 rounded-full ${ragDotColors[getQuestionRAG(score)]}`}
                            />
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-amber-800">
                Scoring Guide
              </p>
              <div className="mt-2 space-y-1 text-xs text-amber-700">
                <p>
                  <strong>0</strong> — Haven&apos;t started, need to begin
                </p>
                <p>
                  <strong>3</strong> — Vague idea, not yet fleshed out
                </p>
                <p>
                  <strong>6</strong> — Draft plan, know direction & people
                </p>
                <p>
                  <strong>9</strong> — Fully researched, plan ready to implement
                </p>
                <p>
                  <strong>10</strong> — Fully embedded and evidenced
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

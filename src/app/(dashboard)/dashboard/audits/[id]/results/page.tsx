"use client";

import { useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Download,
  Printer,
  Share2,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Loader2,
  Plus,
  Trash2,
  Check,
  GitCompareArrows,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SocialValueRadar } from "@/components/charts/radar-chart";
import { ScoreGauge } from "@/components/charts/score-gauge";
import {
  AUDIT_STAGES,
  getScoreInterpretation,
  getQuestionRAG,
  TOMS_THEMES,
  PPN002_OUTCOMES,
} from "@/lib/audit-data";
import type { AuditDoc, ActionItemDoc, StageScoreDoc } from "@/lib/convex-types";
import { generateAIRecommendations, generateExecutiveSummary } from "@/lib/ai-service";
import { usePlanLimits } from "@/hooks/use-plan-limits";
import { UpgradePrompt } from "@/components/upgrade-prompt";

const ragColors: Record<string, string> = {
  red: "bg-red-500",
  amber: "bg-amber-500",
  green: "bg-green-500",
};

const ragBadge: Record<string, string> = {
  red: "bg-red-100 text-red-700",
  amber: "bg-amber-100 text-amber-700",
  green: "bg-green-100 text-green-700",
};

export default function AuditResultsPage() {
  const router = useRouter();
  const params = useParams();
  const auditId = params.id as Id<"audits">;

  const audit = useQuery(api.audits.getById, { auditId }) as AuditDoc | null | undefined;
  const stageScores = useQuery(api.stageScores.getByAudit, { auditId }) as StageScoreDoc[] | undefined;
  const actionItems = useQuery(api.actionItems.getByAudit, { auditId }) as ActionItemDoc[] | undefined;
  const previousScores = useQuery(
    api.stageScores.getByAudit,
    audit?.previousAuditId ? { auditId: audit.previousAuditId as any } : "skip"
  ) as StageScoreDoc[] | undefined;

  const createAction = useMutation(api.actionItems.create);
  const updateAction = useMutation(api.actionItems.update);
  const toggleAction = useMutation(api.actionItems.toggleComplete);
  const removeAction = useMutation(api.actionItems.remove);

  const [editingCell, setEditingCell] = useState<{ id: string; field: string } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAction, setNewAction] = useState({ action: "", stageArea: "", frameworkLink: "" });

  const isLoading =
    audit === undefined ||
    stageScores === undefined ||
    actionItems === undefined;

  if (isLoading) {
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

  const overallScore = audit.overallScore ?? 0;
  const interpretation = getScoreInterpretation(overallScore);

  const orderedStageScores = AUDIT_STAGES.map((stage) => {
    const found = stageScores.find(
      (s: { stageKey: string }) => s.stageKey === stage.key
    );
    return {
      key: stage.key,
      stage: stage.name,
      score: found?.score ?? 0,
      rag: found?.rag ?? ("red" as const),
      strength: found?.keyStrength ?? "—",
      weakness: found?.keyWeakness ?? "—",
    };
  });

  const radarData = orderedStageScores.map((s) => ({
    stage: s.stage,
    score: s.score,
    fullMark: 10,
  }));

  const highPriorityCount = actionItems.filter((a) => a.rag === "red").length;
  const improvementCount = actionItems.filter((a) => a.rag === "amber").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/dashboard/audits/${auditId}`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {audit.organisationName} — Results
            </h1>
            <p className="text-sm text-muted-foreground">
              PROMISE | PROSPER Social Value Assessment
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-3 w-3" />
            Print
          </Button>
          <Link href={`/dashboard/audits/${auditId}/report`}>
            <Button
              size="sm"
              className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
            >
              <Download className="mr-2 h-3 w-3" />
              Export PDF
            </Button>
          </Link>
        </div>
      </div>

      {/* Overall Score Banner */}
      <Card className="overflow-hidden">
        <div
          className={`h-2 ${interpretation.rag === "red" ? "bg-red-500" : interpretation.rag === "amber" ? "bg-amber-500" : "bg-green-500"}`}
        />
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-8 sm:flex-row">
            <ScoreGauge
              score={overallScore}
              maxScore={100}
              label="Overall Score"
            />
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center gap-3 sm:justify-start">
                <Badge
                  className={ragBadge[interpretation.rag]}
                  variant="secondary"
                >
                  {interpretation.label}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Score range: {interpretation.range}/100
                </span>
              </div>
              <p className="mt-3 text-muted-foreground">
                {interpretation.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span>
                    <strong>{highPriorityCount}</strong> high priority actions
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-amber-500" />
                  <span>
                    <strong>{improvementCount}</strong> improvement areas
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="stages">Stage Breakdown</TabsTrigger>
          <TabsTrigger value="actions">Action Plan</TabsTrigger>
          <TabsTrigger value="frameworks">Framework Mapping</TabsTrigger>
          <TabsTrigger value="ai">AI Insights</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Social Value Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <SocialValueRadar data={radarData} />
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  A fuller, more rounded shape indicates balanced social value
                  maturity.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Score Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {orderedStageScores.map((s) => {
                  const rag = getQuestionRAG(s.score);
                  return (
                    <div key={s.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-2.5 w-2.5 rounded-full ${ragColors[rag]}`}
                          />
                          <span className="font-medium">{s.stage}</span>
                        </div>
                        <span className="font-semibold">{s.score}/10</span>
                      </div>
                      <Progress value={s.score * 10} className="h-2" />
                    </div>
                  );
                })}
                <Separator className="my-4" />
                <div className="flex items-center justify-between font-semibold">
                  <span>Overall Score</span>
                  <span>{overallScore}/100</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Key Findings */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-green-200 bg-green-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle2 className="h-5 w-5" />
                  Key Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-green-800">
                  {orderedStageScores
                    .filter((s) => s.score >= 5)
                    .map((s) => (
                      <li key={s.key} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>
                          <strong>{s.stage}:</strong> {s.strength}
                        </span>
                      </li>
                    ))}
                  {orderedStageScores.filter((s) => s.score >= 5).length ===
                    0 && (
                    <li className="text-muted-foreground">
                      No stages scored above 5/10 yet.
                    </li>
                  )}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-red-200 bg-red-50/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  Priority Weaknesses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-red-800">
                  {orderedStageScores
                    .filter((s) => s.score <= 4)
                    .map((s) => (
                      <li key={s.key} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>
                          <strong>{s.stage}:</strong> {s.weakness}
                        </span>
                      </li>
                    ))}
                  {orderedStageScores.filter((s) => s.score <= 4).length ===
                    0 && (
                    <li className="text-muted-foreground">
                      All stages scored above 4/10.
                    </li>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>

          {audit.previousAuditId && previousScores && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitCompareArrows className="h-5 w-5 text-[#1A3358]" />
                  Previous Audit Comparison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Stage</TableHead>
                      <TableHead className="text-right">Previous Score</TableHead>
                      <TableHead className="text-right">Current Score</TableHead>
                      <TableHead className="text-right">Change</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AUDIT_STAGES.map((stage) => {
                      const current = stageScores.find(
                        (s: { stageKey: string }) => s.stageKey === stage.key
                      );
                      const previous = previousScores.find(
                        (s: { stageKey: string }) => s.stageKey === stage.key
                      );
                      const currentScore = current?.score ?? 0;
                      const previousScore = previous?.score ?? 0;
                      const change = currentScore - previousScore;
                      return (
                        <TableRow key={stage.key}>
                          <TableCell className="font-medium">{stage.name}</TableCell>
                          <TableCell className="text-right">{previousScore}/10</TableCell>
                          <TableCell className="text-right font-semibold">{currentScore}/10</TableCell>
                          <TableCell className="text-right">
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                change > 0
                                  ? "text-green-600"
                                  : change < 0
                                    ? "text-red-600"
                                    : "text-muted-foreground"
                              }`}
                            >
                              {change > 0 && <ArrowUp className="h-3 w-3" />}
                              {change < 0 && <ArrowDown className="h-3 w-3" />}
                              {change > 0 ? "+" : ""}
                              {change}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Stages Tab */}
        <TabsContent value="stages" className="space-y-4">
          {orderedStageScores.map((s) => {
            const rag = getQuestionRAG(s.score);
            const stage = AUDIT_STAGES.find((st) => st.key === s.key);
            return (
              <Card
                key={s.key}
                className={`border-l-4 ${
                  rag === "red"
                    ? "border-l-red-500"
                    : rag === "amber"
                      ? "border-l-amber-500"
                      : "border-l-green-500"
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold">{s.stage}</h3>
                        <Badge className={ragBadge[rag]} variant="secondary">
                          {s.score}/10
                        </Badge>
                      </div>
                      {stage && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {stage.description}
                        </p>
                      )}
                      <div className="mt-3 grid gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-medium text-green-700">
                            Strength
                          </p>
                          <p className="mt-1 text-sm">{s.strength}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-red-700">
                            Weakness
                          </p>
                          <p className="mt-1 text-sm">{s.weakness}</p>
                        </div>
                      </div>
                    </div>
                    <ScoreGauge score={s.score} maxScore={10} size={80} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Action Plan Tab */}
        <TabsContent value="actions">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Priority Action Plan</CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAddForm(true)}
              >
                <Plus className="mr-2 h-3 w-3" />
                Add Action
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">Done</TableHead>
                      <TableHead>Priority Action</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Framework</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Deadline</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-8">RAG</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {actionItems.map((action) => (
                      <TableRow
                        key={action._id}
                        className={action.completed ? "opacity-50" : ""}
                      >
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={action.completed}
                            onChange={() =>
                              toggleAction({ actionId: action._id as Id<"actionItems"> })
                            }
                            className="h-4 w-4 rounded border-gray-300 accent-[#E8A020] cursor-pointer"
                          />
                        </TableCell>

                        <TableCell>
                          {editingCell?.id === action._id &&
                          editingCell.field === "action" ? (
                            <Input
                              autoFocus
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={() => {
                                if (editValue.trim() && editValue !== action.action) {
                                  updateAction({
                                    actionId: action._id as Id<"actionItems">,
                                    action: editValue.trim(),
                                  });
                                }
                                setEditingCell(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") e.currentTarget.blur();
                                if (e.key === "Escape") setEditingCell(null);
                              }}
                              className="h-8 text-sm"
                            />
                          ) : (
                            <span
                              className={`cursor-pointer hover:underline ${action.completed ? "line-through" : ""}`}
                              onClick={() => {
                                setEditingCell({ id: action._id, field: "action" });
                                setEditValue(action.action);
                              }}
                            >
                              {action.action}
                            </span>
                          )}
                        </TableCell>

                        <TableCell>{action.stageArea}</TableCell>

                        <TableCell className="text-xs text-muted-foreground">
                          {action.frameworkLink}
                        </TableCell>

                        <TableCell>
                          <Input
                            key={`owner-${action._id}-${action.owner ?? ""}`}
                            defaultValue={action.owner ?? ""}
                            placeholder="Assign…"
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              if (val !== (action.owner ?? "")) {
                                updateAction({
                                  actionId: action._id as Id<"actionItems">,
                                  owner: val,
                                });
                              }
                            }}
                            className="h-8 w-28 text-sm"
                          />
                        </TableCell>

                        <TableCell>
                          <Input
                            type="date"
                            key={`deadline-${action._id}-${action.deadline ?? ""}`}
                            defaultValue={action.deadline ?? ""}
                            onChange={(e) => {
                              updateAction({
                                actionId: action._id as Id<"actionItems">,
                                deadline: e.target.value,
                              });
                            }}
                            className="h-8 w-36 text-sm"
                          />
                        </TableCell>

                        <TableCell>
                          <select
                            value={action.status ?? "not_started"}
                            onChange={(e) =>
                              updateAction({
                                actionId: action._id as Id<"actionItems">,
                                status: e.target.value as
                                  | "not_started"
                                  | "in_progress"
                                  | "complete",
                              })
                            }
                            className="h-8 rounded-md border bg-background px-2 text-sm"
                          >
                            <option value="not_started">Not Started</option>
                            <option value="in_progress">In Progress</option>
                            <option value="complete">Complete</option>
                          </select>
                        </TableCell>

                        <TableCell>
                          <div
                            className={`h-3 w-3 rounded-full ${ragColors[action.rag]}`}
                          />
                        </TableCell>

                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-red-600"
                            onClick={() =>
                              removeAction({ actionId: action._id as Id<"actionItems"> })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}

                    {showAddForm && (
                      <TableRow>
                        <TableCell />
                        <TableCell>
                          <Input
                            autoFocus
                            placeholder="Action description…"
                            value={newAction.action}
                            onChange={(e) =>
                              setNewAction((p) => ({ ...p, action: e.target.value }))
                            }
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Stage area"
                            value={newAction.stageArea}
                            onChange={(e) =>
                              setNewAction((p) => ({ ...p, stageArea: e.target.value }))
                            }
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            placeholder="Framework link"
                            value={newAction.frameworkLink}
                            onChange={(e) =>
                              setNewAction((p) => ({
                                ...p,
                                frameworkLink: e.target.value,
                              }))
                            }
                            className="h-8 text-sm"
                          />
                        </TableCell>
                        <TableCell colSpan={3} />
                        <TableCell />
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-green-600"
                              disabled={!newAction.action.trim()}
                              onClick={async () => {
                                await createAction({
                                  auditId,
                                  action: newAction.action.trim(),
                                  stageArea: newAction.stageArea.trim() || "General",
                                  frameworkLink: newAction.frameworkLink.trim() || "All TOMS Themes",
                                  rag: "amber",
                                });
                                setNewAction({ action: "", stageArea: "", frameworkLink: "" });
                                setShowAddForm(false);
                              }}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7"
                              onClick={() => {
                                setShowAddForm(false);
                                setNewAction({ action: "", stageArea: "", frameworkLink: "" });
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}

                    {actionItems.length === 0 && !showAddForm && (
                      <TableRow>
                        <TableCell
                          colSpan={9}
                          className="py-8 text-center text-sm text-muted-foreground"
                        >
                          No action items yet. Click &ldquo;Add Action&rdquo; to create one.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Framework Mapping Tab */}
        <TabsContent value="frameworks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>National TOMS — 5 Themes</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Theme</TableHead>
                    <TableHead>Key Outcomes</TableHead>
                    <TableHead>Example Measures</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TOMS_THEMES.map((theme) => (
                    <TableRow key={theme.key}>
                      <TableCell className="font-semibold">
                        {theme.name}
                      </TableCell>
                      <TableCell className="text-sm">
                        {theme.outcomes}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {theme.measures}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>UK Gov PPN 002 — 5 Missions & 8 Outcomes</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Outcome</TableHead>
                    <TableHead>Government Mission</TableHead>
                    <TableHead>Policy Outcome</TableHead>
                    <TableHead>Focus Areas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PPN002_OUTCOMES.map((o) => (
                    <TableRow key={o.key}>
                      <TableCell className="font-semibold">{o.key}</TableCell>
                      <TableCell className="text-sm">{o.mission}</TableCell>
                      <TableCell className="text-sm">{o.outcome}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {o.focus}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Insights Tab */}
        <TabsContent value="ai" className="space-y-6">
          <AIInsightsTab
            organisationName={audit.organisationName}
            stageScores={orderedStageScores}
            overallScore={overallScore}
            actionCount={actionItems.length}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  AI Insights Tab                                                   */
/* ------------------------------------------------------------------ */

interface AIInsightsTabProps {
  organisationName: string;
  stageScores: Array<{ stage: string; score: number; strength?: string; weakness?: string }>;
  overallScore: number;
  actionCount: number;
}

function AIInsightsTab({ organisationName, stageScores, overallScore, actionCount }: AIInsightsTabProps) {
  const { limits } = usePlanLimits();

  const [recommendations, setRecommendations] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);

  const handleGenerateRecommendations = useCallback(async () => {
    setLoadingRecs(true);
    try {
      const result = await generateAIRecommendations(
        organisationName,
        undefined,
        stageScores,
        overallScore
      );
      setRecommendations(result);
    } finally {
      setLoadingRecs(false);
    }
  }, [organisationName, stageScores, overallScore]);

  const handleGenerateSummary = useCallback(async () => {
    setLoadingSummary(true);
    try {
      const result = await generateExecutiveSummary(
        organisationName,
        undefined,
        stageScores,
        overallScore,
        actionCount
      );
      setSummary(result);
    } finally {
      setLoadingSummary(false);
    }
  }, [organisationName, stageScores, overallScore, actionCount]);

  if (!limits.aiFeatures) {
    return (
      <UpgradePrompt
        feature="AI Insights"
        description="Unlock AI-powered recommendations, executive summaries, and tailored action plans to accelerate your social value journey."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Recommendations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#E8A020]" />
            AI Recommendations
          </CardTitle>
          <Button
            size="sm"
            className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
            disabled={loadingRecs}
            onClick={handleGenerateRecommendations}
          >
            {loadingRecs ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                Analysing…
              </>
            ) : recommendations ? (
              "Regenerate"
            ) : (
              "Generate AI Recommendations"
            )}
          </Button>
        </CardHeader>
        <CardContent>
          {loadingRecs && !recommendations && (
            <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Analyzing your audit data…
            </div>
          )}
          {recommendations && (
            <div className="whitespace-pre-line text-sm leading-relaxed">
              {recommendations}
            </div>
          )}
          {!loadingRecs && !recommendations && (
            <p className="py-4 text-sm text-muted-foreground">
              Click the button above to generate tailored recommendations based on your audit results.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5 text-[#1A3358]" />
            Executive Summary
          </CardTitle>
          <Button
            size="sm"
            variant="outline"
            disabled={loadingSummary}
            onClick={handleGenerateSummary}
          >
            {loadingSummary ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                Generating…
              </>
            ) : summary ? (
              "Regenerate"
            ) : (
              "Generate Executive Summary"
            )}
          </Button>
        </CardHeader>
        <CardContent>
          {loadingSummary && !summary && (
            <div className="flex items-center gap-3 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Analyzing your audit data…
            </div>
          )}
          {summary && (
            <div className="whitespace-pre-line text-sm leading-relaxed">
              {summary}
            </div>
          )}
          {!loadingSummary && !summary && (
            <p className="py-4 text-sm text-muted-foreground">
              Click the button above to generate a professional executive summary for your report.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

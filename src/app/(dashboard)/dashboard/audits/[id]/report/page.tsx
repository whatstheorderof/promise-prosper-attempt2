"use client";

import { useRouter, useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { ArrowLeft, Download, Printer, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AUDIT_STAGES,
  getScoreInterpretation,
  getQuestionRAG,
} from "@/lib/audit-data";
import { SocialValueRadar } from "@/components/charts/radar-chart";
import { format } from "date-fns";
import type { AuditDoc, ActionItemDoc, StageScoreDoc } from "@/lib/convex-types";

function RagDot({ score }: { score: number }) {
  const rag = getQuestionRAG(score);
  const color =
    rag === "red" ? "#DC2626" : rag === "amber" ? "#F59E0B" : "#16A34A";
  return (
    <span
      style={{
        display: "inline-block",
        width: 12,
        height: 12,
        borderRadius: "50%",
        backgroundColor: color,
        marginRight: 6,
      }}
    />
  );
}

export default function ReportPage() {
  const router = useRouter();
  const params = useParams();
  const auditId = params.id as Id<"audits">;

  const audit = useQuery(api.audits.getById, { auditId }) as AuditDoc | null | undefined;
  const stageScores = useQuery(api.stageScores.getByAudit, { auditId }) as StageScoreDoc[] | undefined;
  const actionItems = useQuery(api.actionItems.getByAudit, { auditId }) as ActionItemDoc[] | undefined;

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
  const reportDate = format(
    new Date(audit.completedAt ?? audit.createdAt),
    "d MMMM yyyy"
  );

  const orderedStageScores = AUDIT_STAGES.map((stage) => {
    const found = stageScores.find(
      (s: { stageKey: string }) => s.stageKey === stage.key
    );
    return {
      key: stage.key,
      stage: stage.name,
      score: found?.score ?? 0,
      strength: found?.keyStrength ?? "—",
      weakness: found?.keyWeakness ?? "—",
    };
  });

  const radarData = orderedStageScores.map((s) => ({
    stage: s.stage,
    score: s.score,
    fullMark: 10,
  }));

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Screen-only controls */}
      <div className="mb-6 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              router.push(`/dashboard/audits/${auditId}/results`)
            }
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold">PDF Report Preview</h1>
            <p className="text-sm text-muted-foreground">
              Preview and export your audit report
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print / Save PDF
          </Button>
          <Button
            className="bg-[#E8A020] text-white hover:bg-[#D4911C]"
            onClick={handlePrint}
          >
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Printable Report */}
      <div className="mx-auto max-w-[800px] bg-white p-8 shadow-lg print:max-w-none print:p-0 print:shadow-none">
        <style jsx>{`
          @media print {
            @page {
              margin: 20mm;
              size: A4;
            }
            .page-break {
              page-break-before: always;
            }
            .cover-page {
              page-break-after: always;
            }
          }
        `}</style>

        {/* Cover Page - print only */}
        <div className="hidden print:block" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", pageBreakAfter: "always" }}>
          <div style={{ width: 80, height: 80, borderRadius: 16, backgroundColor: "#1A3358", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "bold", fontSize: 32, margin: "0 auto 24px" }}>
            H
          </div>
          <p style={{ fontSize: 14, color: "#6B7280", letterSpacing: 4, textTransform: "uppercase", marginBottom: 40 }}>
            The Heaven Company
          </p>
          <h1 style={{ fontSize: 42, fontWeight: 700, color: "#1A3358", marginBottom: 8, lineHeight: 1.1 }}>
            PROMISE | PROSPER
          </h1>
          <h2 style={{ fontSize: 22, color: "#6B7280", fontWeight: 300, marginBottom: 48 }}>
            Social Value Audit Report
          </h2>
          <div style={{ width: 60, height: 3, backgroundColor: "#E8A020", margin: "0 auto 48px" }} />
          <div style={{ fontSize: 18, marginBottom: 8 }}>
            <strong>{audit.organisationName}</strong>
          </div>
          <div style={{ fontSize: 14, color: "#6B7280", marginBottom: 32 }}>
            Prepared for {audit.contactName}
          </div>
          <div style={{ fontSize: 13, color: "#6B7280" }}>
            {reportDate}
          </div>
          {audit.version && (
            <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 8 }}>
              Version {audit.version}
            </div>
          )}
        </div>

        {/* Cover / Header */}
        <div
          style={{
            borderBottom: "4px solid #1A3358",
            paddingBottom: 24,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: "#1A3358",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: "bold",
                    fontSize: 16,
                  }}
                >
                  H
                </div>
                <div>
                  <p
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#1A3358",
                    }}
                  >
                    THE HEAVEN COMPANY
                  </p>
                  <p style={{ fontSize: 10, color: "#6B7280" }}>
                    your responsible choice.
                  </p>
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: 10, color: "#6B7280" }}>Report generated</p>
              <p style={{ fontSize: 12, fontWeight: 600 }}>{reportDate}</p>
            </div>
          </div>

          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: "#1A3358",
              marginTop: 24,
              marginBottom: 4,
            }}
          >
            PROMISE | PROSPER
          </h1>
          <h2
            style={{
              fontSize: 18,
              fontWeight: 400,
              color: "#6B7280",
              marginBottom: 16,
            }}
          >
            Social Value Audit Report
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: audit.version ? "1fr 1fr 1fr" : "1fr 1fr",
              gap: 16,
              fontSize: 13,
            }}
          >
            <div>
              <p style={{ color: "#6B7280", fontSize: 11 }}>Organisation</p>
              <p style={{ fontWeight: 600 }}>{audit.organisationName}</p>
            </div>
            <div>
              <p style={{ color: "#6B7280", fontSize: 11 }}>Completed by</p>
              <p style={{ fontWeight: 600 }}>{audit.contactName}</p>
            </div>
            {audit.version && (
              <div>
                <p style={{ color: "#6B7280", fontSize: 11 }}>Version</p>
                <p style={{ fontWeight: 600 }}>{audit.version}</p>
              </div>
            )}
          </div>
        </div>

        {/* Overall Score */}
        <div
          style={{
            backgroundColor: "#F8FAFC",
            borderRadius: 12,
            padding: 24,
            marginBottom: 32,
            border: `2px solid ${interpretation.rag === "red" ? "#FCA5A5" : interpretation.rag === "amber" ? "#FCD34D" : "#86EFAC"}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ textAlign: "center" }}>
              <p
                style={{
                  fontSize: 48,
                  fontWeight: 700,
                  color: "#1A3358",
                  lineHeight: 1,
                }}
              >
                {overallScore}
              </p>
              <p style={{ fontSize: 14, color: "#6B7280" }}>/100</p>
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color:
                    interpretation.rag === "red"
                      ? "#DC2626"
                      : interpretation.rag === "amber"
                        ? "#D97706"
                        : "#16A34A",
                }}
              >
                {interpretation.label} ({interpretation.range})
              </p>
              <p style={{ fontSize: 13, color: "#6B7280", marginTop: 4 }}>
                {interpretation.description}
              </p>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A3358", marginBottom: 12 }}>
          Executive Summary
        </h3>
        <div style={{ backgroundColor: "#F8FAFC", borderRadius: 8, padding: 16, marginBottom: 32, fontSize: 13, lineHeight: 1.8, color: "#374151" }}>
          <p>
            This PROMISE | PROSPER Social Value Audit assesses <strong>{audit.organisationName}</strong>&apos;s
            current social value maturity across seven key stages. The organisation achieved an overall score
            of <strong>{overallScore}/100</strong>, placing them in the <strong>{interpretation.label}</strong> category.
          </p>
          <p style={{ marginTop: 8 }}>
            {interpretation.description}
          </p>
          <p style={{ marginTop: 8 }}>
            {orderedStageScores.filter(s => s.score >= 5).length > 0
              ? `Key strengths were identified in ${orderedStageScores.filter(s => s.score >= 5).map(s => s.stage).join(", ")}.`
              : "No stages scored above 5/10, indicating significant opportunity for improvement across all areas."
            }
            {orderedStageScores.filter(s => s.score <= 3).length > 0
              ? ` Priority attention is needed in ${orderedStageScores.filter(s => s.score <= 3).map(s => s.stage).join(", ")}.`
              : ""
            }
          </p>
          <p style={{ marginTop: 8 }}>
            A total of {actionItems.length} priority action{actionItems.length !== 1 ? "s" : ""} {actionItems.length !== 1 ? "have" : "has"} been
            identified to support the organisation&apos;s social value journey.
          </p>
        </div>

        {/* Score Summary Table */}
        <h3
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "#1A3358",
            marginBottom: 12,
          }}
        >
          Stage Score Summary
        </h3>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: 32,
            fontSize: 13,
          }}
        >
          <thead>
            <tr style={{ borderBottom: "2px solid #E2E8F0" }}>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  color: "#6B7280",
                  fontWeight: 600,
                }}
              >
                Stage
              </th>
              <th
                style={{
                  textAlign: "center",
                  padding: "8px 12px",
                  color: "#6B7280",
                  fontWeight: 600,
                }}
              >
                Score /10
              </th>
              <th
                style={{
                  textAlign: "center",
                  padding: "8px 12px",
                  color: "#6B7280",
                  fontWeight: 600,
                }}
              >
                RAG
              </th>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  color: "#6B7280",
                  fontWeight: 600,
                }}
              >
                Key Strength
              </th>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  color: "#6B7280",
                  fontWeight: 600,
                }}
              >
                Key Weakness
              </th>
            </tr>
          </thead>
          <tbody>
            {orderedStageScores.map((s, i) => (
              <tr
                key={s.key}
                style={{
                  borderBottom: "1px solid #E2E8F0",
                  backgroundColor: i % 2 === 0 ? "#FAFBFC" : "white",
                }}
              >
                <td style={{ padding: "10px 12px", fontWeight: 600 }}>
                  {i + 1}. {s.stage}
                </td>
                <td
                  style={{
                    padding: "10px 12px",
                    textAlign: "center",
                    fontWeight: 700,
                  }}
                >
                  {s.score}
                </td>
                <td style={{ padding: "10px 12px", textAlign: "center" }}>
                  <RagDot score={s.score} />
                </td>
                <td style={{ padding: "10px 12px", fontSize: 12 }}>
                  {s.strength}
                </td>
                <td style={{ padding: "10px 12px", fontSize: 12 }}>
                  {s.weakness}
                </td>
              </tr>
            ))}
            <tr style={{ borderTop: "2px solid #1A3358" }}>
              <td style={{ padding: "10px 12px", fontWeight: 700 }}>Overall</td>
              <td
                style={{
                  padding: "10px 12px",
                  textAlign: "center",
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                {overallScore}/100
              </td>
              <td style={{ padding: "10px 12px", textAlign: "center" }}>
                <RagDot score={overallScore / 10} />
              </td>
              <td colSpan={2} />
            </tr>
          </tbody>
        </table>

        {/* Social Value Profile */}
        <div className="page-break" />
        <h3
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "#1A3358",
            marginBottom: 12,
          }}
        >
          Social Value Profile
        </h3>
        <div
          style={{
            border: "1px solid #E2E8F0",
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
            backgroundColor: "#FFFFFF",
          }}
        >
          <div style={{ width: "100%", height: 520 }}>
            <SocialValueRadar data={radarData} />
          </div>
          <p style={{ marginTop: 8, fontSize: 14, color: "#6B7280", textAlign: "center" }}>
            A fuller, more rounded shape indicates balanced social value maturity.
          </p>
        </div>

        {/* Priority Action Plan */}
        <h3
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "#1A3358",
            marginBottom: 12,
          }}
        >
          Priority Action Plan
        </h3>
        {actionItems.length > 0 ? (
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: 32,
              fontSize: 12,
            }}
          >
            <thead>
              <tr style={{ borderBottom: "2px solid #E2E8F0" }}>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    color: "#6B7280",
                    fontWeight: 600,
                  }}
                >
                  #
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    color: "#6B7280",
                    fontWeight: 600,
                  }}
                >
                  Action
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    color: "#6B7280",
                    fontWeight: 600,
                  }}
                >
                  Stage
                </th>
                <th
                  style={{
                    textAlign: "left",
                    padding: "8px 12px",
                    color: "#6B7280",
                    fontWeight: 600,
                  }}
                >
                  Framework
                </th>
                <th
                  style={{
                    textAlign: "center",
                    padding: "8px 12px",
                    color: "#6B7280",
                    fontWeight: 600,
                  }}
                >
                  RAG
                </th>
              </tr>
            </thead>
            <tbody>
              {actionItems.map((a, i) => (
                <tr
                  key={a._id}
                  style={{
                    borderBottom: "1px solid #E2E8F0",
                    backgroundColor: i % 2 === 0 ? "#FAFBFC" : "white",
                  }}
                >
                  <td style={{ padding: "8px 12px" }}>{i + 1}</td>
                  <td style={{ padding: "8px 12px" }}>{a.action}</td>
                  <td style={{ padding: "8px 12px" }}>{a.stageArea}</td>
                  <td
                    style={{
                      padding: "8px 12px",
                      color: "#6B7280",
                      fontSize: 11,
                    }}
                  >
                    {a.frameworkLink}
                  </td>
                  <td style={{ padding: "8px 12px", textAlign: "center" }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor:
                          a.rag === "red"
                            ? "#DC2626"
                            : a.rag === "amber"
                              ? "#F59E0B"
                              : "#16A34A",
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p
            style={{ fontSize: 13, color: "#6B7280", marginBottom: 32 }}
          >
            No action items generated for this audit.
          </p>
        )}

        {/* Scoring Key */}
        <h3
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "#1A3358",
            marginBottom: 12,
          }}
        >
          Score Interpretation Key
        </h3>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: 32,
            fontSize: 12,
          }}
        >
          <tbody>
            {[
              {
                range: "0–30",
                rag: "red",
                label: "RED — Critical",
                desc: "Social value is largely absent or undocumented. Urgent action needed.",
              },
              {
                range: "31–55",
                rag: "amber",
                label: "AMBER — Developing",
                desc: "Some activity exists but lacks structure or evidence.",
              },
              {
                range: "56–75",
                rag: "amber",
                label: "AMBER/GREEN",
                desc: "Reasonable foundation in place. Close specific gaps.",
              },
              {
                range: "76–90",
                rag: "green",
                label: "GREEN — Strong",
                desc: "Well-embedded. Maintain momentum and improve reporting.",
              },
              {
                range: "91–100",
                rag: "green",
                label: "OUTSTANDING",
                desc: "Sector-leading practice. Leverage for competitive advantage.",
              },
            ].map((item) => (
              <tr
                key={item.range}
                style={{ borderBottom: "1px solid #E2E8F0" }}
              >
                <td style={{ padding: "8px 12px", fontWeight: 600, width: 80 }}>
                  {item.range}
                </td>
                <td style={{ padding: "8px 12px", width: 30 }}>
                  <span
                    style={{
                      display: "inline-block",
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor:
                        item.rag === "red"
                          ? "#DC2626"
                          : item.rag === "amber"
                            ? "#F59E0B"
                            : "#16A34A",
                    }}
                  />
                </td>
                <td style={{ padding: "8px 12px", fontWeight: 600 }}>
                  {item.label}
                </td>
                <td style={{ padding: "8px 12px", color: "#6B7280" }}>
                  {item.desc}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <div
          style={{
            borderTop: "2px solid #1A3358",
            paddingTop: 16,
            marginTop: 32,
            fontSize: 11,
            color: "#6B7280",
          }}
        >
          <div
            style={{ display: "flex", justifyContent: "space-between" }}
          >
            <div>
              <p style={{ fontWeight: 600, color: "#1A3358" }}>
                THE HEAVEN COMPANY
              </p>
              <p>PROMISE | PROSPER™ Social Value Audit</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p>Framework: National TOMS · UK Gov PPN 002</p>
              <p>© {new Date().getFullYear()} The Heaven Company</p>
            </div>
          </div>
          <p style={{ marginTop: 12, fontSize: 10, fontStyle: "italic" }}>
            This audit is a working tool. Review and update at least annually.
            Social value commitments made in tenders must reflect activities
            documented and evidenced in this audit.
          </p>
        </div>
      </div>
    </>
  );
}

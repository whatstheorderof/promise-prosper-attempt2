const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

interface AIResponse {
  content: string;
  model: string;
}

export async function generateAIRecommendations(
  organisationName: string,
  sector: string | undefined,
  stageScores: Array<{ stage: string; score: number; strength?: string; weakness?: string }>,
  overallScore: number
): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  if (!apiKey) {
    return generateFallbackRecommendations(stageScores, overallScore);
  }

  const prompt = `You are a social value consultant for The Heaven Company, experts in the PROMISE | PROSPER framework for social value auditing.

Organisation: ${organisationName}
${sector ? `Sector: ${sector}` : ""}
Overall Score: ${overallScore}/100

Stage Scores:
${stageScores.map(s => `- ${s.stage}: ${s.score}/10${s.weakness ? ` (Weakness: ${s.weakness})` : ""}`).join("\n")}

Based on these audit results, provide 3-5 specific, actionable recommendations tailored to this organisation. For each recommendation:
1. State the recommendation clearly
2. Explain WHY it matters for their social value score
3. Link it to the relevant PROMISE|PROSPER stage

Keep the tone professional and constructive. Format as a numbered list. Do not use markdown headers.`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "https://promiseprosper.app",
        "X-Title": "Promise & Prosper Social Value Audit",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.error("OpenRouter API error:", response.status);
      return generateFallbackRecommendations(stageScores, overallScore);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? generateFallbackRecommendations(stageScores, overallScore);
  } catch (error) {
    console.error("AI recommendation error:", error);
    return generateFallbackRecommendations(stageScores, overallScore);
  }
}

export async function generateExecutiveSummary(
  organisationName: string,
  sector: string | undefined,
  stageScores: Array<{ stage: string; score: number }>,
  overallScore: number,
  actionCount: number
): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  if (!apiKey) {
    return `This PROMISE | PROSPER Social Value Audit assesses ${organisationName}'s current social value maturity across seven key stages. The organisation achieved an overall score of ${overallScore}/100. A total of ${actionCount} priority actions have been identified.`;
  }

  const prompt = `Write a concise executive summary (3-4 paragraphs) for a social value audit report.

Organisation: ${organisationName}
${sector ? `Sector: ${sector}` : ""}
Overall Score: ${overallScore}/100
Number of Actions: ${actionCount}

Stage Scores:
${stageScores.map(s => `- ${s.stage}: ${s.score}/10`).join("\n")}

The report uses the PROMISE | PROSPER framework (7 stages: Promise, Reason, Obligations, Strategy, People & Proof, Engage, Realism) aligned to National TOMS and UK Government PPN 002.

Write in a professional, encouraging tone. No markdown formatting. No headers. Just flowing paragraphs.`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "https://promiseprosper.app",
        "X-Title": "Promise & Prosper Social Value Audit",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      return `This audit assesses ${organisationName}'s social value maturity, scoring ${overallScore}/100 with ${actionCount} priority actions identified.`;
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? `This audit assesses ${organisationName}'s social value maturity.`;
  } catch {
    return `This audit assesses ${organisationName}'s social value maturity, scoring ${overallScore}/100 with ${actionCount} priority actions identified.`;
  }
}

function generateFallbackRecommendations(
  stageScores: Array<{ stage: string; score: number }>,
  overallScore: number
): string {
  const weakStages = stageScores.filter(s => s.score <= 5).sort((a, b) => a.score - b.score);
  const lines: string[] = [];

  if (weakStages.length > 0) {
    lines.push(`Based on the audit score of ${overallScore}/100, the following areas require priority attention:`);
    lines.push("");
    weakStages.slice(0, 5).forEach((s, i) => {
      const recs: Record<string, string> = {
        "Promise": "Formalise and document ESG commitments, then communicate them clearly to all staff and stakeholders.",
        "Reason": "Build a documented business case with quantified ROI for social value activities.",
        "Obligations": "Conduct a comprehensive legal compliance review covering Equality Act, Modern Slavery Act, and living wage requirements.",
        "Strategy": "Develop a written Social Value Strategy with SMART targets, timescales, and governance structures.",
        "People & Proof": "Appoint a named Social Value Lead and implement systematic data capture for evidence collection.",
        "Engage": "Create a formal stakeholder engagement plan and map your supply chain against social value criteria.",
        "Realism": "Set realistic delivery milestones with named owners and begin evidencing social value activity immediately.",
      };
      lines.push(`${i + 1}. ${s.stage} (Score: ${s.score}/10): ${recs[s.stage] ?? "Focus on improving this area through structured planning and evidence collection."}`);
    });
  } else {
    lines.push(`The organisation scored ${overallScore}/100, indicating a solid foundation. Focus on maintaining momentum and seeking accreditation opportunities.`);
  }

  return lines.join("\n");
}

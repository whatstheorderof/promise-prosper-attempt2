export type RAGStatus = "red" | "amber" | "green";

export interface AuditQuestion {
  id: string;
  text: string;
  stageKey: string;
  tomsTheme: string[];
  ppn002Outcome: string[];
  ppnPolicyTags?: string[];
  helpText?: string;
}

export interface AuditStage {
  key: string;
  name: string;
  letter: string;
  description: string;
  tomsAlignment: string;
  ppn002Alignment: string;
  questions: AuditQuestion[];
}

export interface TOMSTheme {
  key: string;
  name: string;
  outcomes: string;
  measures: string;
}

export interface PPN002Outcome {
  key: string;
  mission: string;
  outcome: string;
  focus: string;
}

export const TOMS_THEMES: TOMSTheme[] = [
  {
    key: "work",
    name: "WORK",
    outcomes: "More local people employed; apprenticeships; in-work progression",
    measures: "No. of new jobs; no. of apprenticeships (Level 2/3/4+); training hours; jobs for disadvantaged groups",
  },
  {
    key: "economy",
    name: "ECONOMY",
    outcomes: "More spend with local SMEs; VCSE engagement; inclusive growth",
    measures: "% supply chain spend with SMEs; no. of social enterprises in supply chain; economic multiplier value",
  },
  {
    key: "community",
    name: "COMMUNITY",
    outcomes: "Volunteering; social inclusion; health & wellbeing; reducing inequalities",
    measures: "Employee volunteering hours; no. of community beneficiaries; wellbeing improvements reported",
  },
  {
    key: "planet",
    name: "PLANET",
    outcomes: "Carbon reduction; sustainable transport; biodiversity; resource efficiency",
    measures: "CO2e tonnes reduced; car miles saved; % waste recycled; biodiversity net gain units",
  },
  {
    key: "innovation",
    name: "INNOVATION",
    outcomes: "New approaches; collaboration; knowledge sharing",
    measures: "New partnerships formed; innovation projects; knowledge-sharing events held",
  },
];

export const PPN002_OUTCOMES: PPN002Outcome[] = [
  { key: "O1", mission: "Kick-start economic growth", outcome: "Fair work", focus: "Living wage, permanent contracts, pay gap reporting, sick pay, apprenticeships" },
  { key: "O2", mission: "Kick-start economic growth", outcome: "Diverse & inclusive supply chains", focus: "SME & VCSE involvement; local supply chain; reducing barriers" },
  { key: "O3", mission: "Clean energy superpower", outcome: "Reduce environmental impact", focus: "Carbon reduction; biodiversity; clean energy; net zero commitments" },
  { key: "O4", mission: "Take back our streets", outcome: "Reduce crime & build safe communities", focus: "Supporting ex-offenders; community safety initiatives" },
  { key: "O5", mission: "Break down barriers to opportunity", outcome: "Improve opportunities for disadvantaged groups", focus: "Employment for care leavers, prison leavers, long-term unemployed, disabled people" },
  { key: "O6", mission: "Build an NHS fit for the future", outcome: "Improve health & wellbeing", focus: "Physical and mental health support; healthy workplace" },
  { key: "O7", mission: "Break down barriers to opportunity", outcome: "Strengthen community integration", focus: "Tackling loneliness; volunteering; community cohesion" },
  { key: "O8", mission: "Kick-start economic growth", outcome: "Support innovation & levelling up", focus: "Investment in deprived areas; skills partnerships; innovation" },
];

export const AUDIT_STAGES: AuditStage[] = [
  {
    key: "promise",
    name: "Promise",
    letter: "P",
    description: "A personal commitment is being made to ESG & ethical business practice, carbon reduction, healthy workplace, or other initiative.",
    tomsAlignment: "All 5 themes — Promise-stage activity lays the foundation across Work, Economy, Community, Planet and Innovation.",
    ppn002Alignment: "Foundation for all outcomes — PPN 002 expects specific, measurable, time-bound commitments. Bid credibility is scored on leadership commitment.",
    questions: [
      {
        id: "promise-1",
        text: "Have you made a personal commitment to Environmental, Social and Governance (ESG)?",
        stageKey: "promise",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
        helpText: "What specific ESG commitments have you made as a leader? Are commitments documented and communicated?",
      },
      {
        id: "promise-2",
        text: "Are your Environmental, Social and Governance (ESG) commitments documented and communicated to all staff?",
        stageKey: "promise",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
        helpText: "How do commitments align with your organisation's values and culture?",
      },
      {
        id: "promise-3",
        text: "Do your commitments align with your organisation's values and culture?",
        stageKey: "promise",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
      },
    ],
  },
  {
    key: "reason",
    name: "Reason",
    letter: "R",
    description: "The rationale — what is the clear and justified business case for this commitment? Personal commitment combined with a sound business case is essential.",
    tomsAlignment: "Economy / Innovation — TOMS financial proxies (SV£) help quantify the business case.",
    ppn002Alignment: "O8 Innovation & levelling up — Commissioners expect suppliers to demonstrate viability and capability.",
    questions: [
      {
        id: "reason-1",
        text: "Have you worked out the rationale and identified a clear, justified business case?",
        stageKey: "reason",
        tomsTheme: ["economy", "innovation"],
        ppn002Outcome: ["O1", "O8"],
        helpText: "What is your financial and strategic business case for social value?",
      },
      {
        id: "reason-2",
        text: "Have you defined what success will look like for you?",
        stageKey: "reason",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
        helpText: "How does it connect to contract wins, risk management and competitive advantage?",
      },
      {
        id: "reason-3",
        text: "Have you identified and analysed your competition?",
        stageKey: "reason",
        tomsTheme: ["innovation"],
        ppn002Outcome: ["O8"],
        helpText: "Have you quantified the potential return?",
      },
    ],
  },
  {
    key: "obligations",
    name: "Obligations",
    letter: "O",
    description: "What is morally right, legally or regulatory required? What is the baseline and what goes beyond minimum requirement — living wage, fairness at work, ethics.",
    tomsAlignment: "Work / Community — TOMS Theme WORK includes workforce diversity monitoring, gender/ethnicity pay gap reporting, inclusion training hours.",
    ppn002Alignment: "O1 Fair work / O5 Disadvantaged groups — PPN 002 requires gender and ethnicity pay gap monitoring. O5 covers employment of people from protected characteristic groups.",
    questions: [
      {
        id: "obligations-1",
        text: "Have you fully researched what is legally required and morally right?",
        stageKey: "obligations",
        tomsTheme: ["work", "community"],
        ppn002Outcome: ["O1", "O5"],
        helpText: "Including DEI — Equality Act 2010, protected characteristics, gender & ethnicity pay gap reporting.",
      },
      {
        id: "obligations-2",
        text: "Are you compliant with all legal obligations (Modern Slavery Act, Equality Act 2010, National Living Wage)?",
        stageKey: "obligations",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1"],
        ppnPolicyTags: ["PPN 002", "PPN 009"],
      },
      {
        id: "obligations-3",
        text: "Do you pay the Real Living Wage (above National Minimum Wage, NMW)?",
        stageKey: "obligations",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1"],
      },
      {
        id: "obligations-4",
        text: "Do you have a formal DEI — Diversity, Equity and Inclusion — policy in place?",
        stageKey: "obligations",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1", "O5"],
      },
      {
        id: "obligations-5",
        text: "Are you monitoring and reporting on gender and ethnicity pay gaps?",
        stageKey: "obligations",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1", "O5"],
      },
    ],
  },
  {
    key: "strategy",
    name: "Strategy",
    letter: "S",
    description: "Is this integrated as a core aspect of operations, or a bolt-on activity? How is it included in day-to-day work processes and systems?",
    tomsAlignment: "All 5 themes — Strategy stage ensures social value is embedded across all TOMS themes in operational delivery.",
    ppn002Alignment: "All outcomes — PPN 002 awards higher scores to strategies that are integrated, measured and governed.",
    questions: [
      {
        id: "strategy-1",
        text: "Have you created your strategy and delivery processes?",
        stageKey: "strategy",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
        helpText: "Is social value embedded in your business strategy or treated as a separate initiative?",
      },
      {
        id: "strategy-2",
        text: "Do you have a written Social Value (SV) / Environmental, Social and Governance (ESG) strategy with Specific, Measurable, Achievable, Relevant and Time-bound (SMART) targets and timescales?",
        stageKey: "strategy",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
      },
      {
        id: "strategy-3",
        text: "How is social value integrated into procurement, Human Resources (HR), operations and client delivery?",
        stageKey: "strategy",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
      },
      {
        id: "strategy-4",
        text: "What governance structures exist to oversee delivery?",
        stageKey: "strategy",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
      },
    ],
  },
  {
    key: "people-proof",
    name: "People & Proof",
    letter: "P",
    description: "Who will be involved and what is the cost base? Do you have the evidence, data and resources to support your claims?",
    tomsAlignment: "Work — TOMS Work theme measures include workforce demographics, training, and employment of disadvantaged groups.",
    ppn002Alignment: "O1 O2 O5 — PPN 002 MACs 1b/1c/1d require evidence of fair employment practices and diverse workforce.",
    questions: [
      {
        id: "people-proof-1",
        text: "Have you established who will be involved and your cost base?",
        stageKey: "people-proof",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1", "O2", "O5"],
        helpText: "Do you have a DEI policy and does your workforce reflect the communities you serve?",
      },
      {
        id: "people-proof-2",
        text: "Do you have a named Social Value / Environmental, Social and Governance (ESG) lead?",
        stageKey: "people-proof",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1"],
      },
      {
        id: "people-proof-3",
        text: "Do you have a data capture system for evidence collection?",
        stageKey: "people-proof",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
      },
      {
        id: "people-proof-4",
        text: "Does your workforce reflect the communities you serve?",
        stageKey: "people-proof",
        tomsTheme: ["work"],
        ppn002Outcome: ["O1", "O5"],
      },
    ],
  },
  {
    key: "engage",
    name: "Engage",
    letter: "E",
    description: "Do you have a stakeholder analysis and engagement plan? How are you communicating and embedding social value externally?",
    tomsAlignment: "Community / Economy — TOMS Community theme includes volunteering, social inclusion. Economy theme covers supply chain.",
    ppn002Alignment: "O7 Community / O2 Supply chains — PPN 002 expects inclusive engagement and diverse supply chain mapping.",
    questions: [
      {
        id: "engage-1",
        text: "Do you have a stakeholder analysis and engagement plan?",
        stageKey: "engage",
        tomsTheme: ["community"],
        ppn002Outcome: ["O7"],
        helpText: "Ensure engagement is inclusive and accessible to people with protected characteristics.",
      },
      {
        id: "engage-2",
        text: "Have you profiled your clients and supply chain?",
        stageKey: "engage",
        tomsTheme: ["economy"],
        ppn002Outcome: ["O2"],
        helpText: "Map your supply chain against social value and DEI criteria.",
      },
      {
        id: "engage-3",
        text: "Have you identified local small and medium-sized enterprises (SMEs) and voluntary, community and social enterprises (VCSEs) you could work with?",
        stageKey: "engage",
        tomsTheme: ["economy"],
        ppn002Outcome: ["O2"],
        ppnPolicyTags: ["PPN 002", "PPN 001"],
      },
    ],
  },
  {
    key: "realism",
    name: "Realism",
    letter: "R",
    description: "Have you appreciated the scale of what is needed? Are your commitments realistic and deliverable with available resources?",
    tomsAlignment: "All themes — Realism ensures commitments across all TOMS themes are proportionate and achievable.",
    ppn002Alignment: "All outcomes / PPN 002 reporting — PPN 002 requires realistic, deliverable commitments with named owners and review milestones.",
    questions: [
      {
        id: "realism-1",
        text: "Have you appreciated the scale of what is needed?",
        stageKey: "realism",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
        helpText: "Validate commitments against available resource.",
      },
      {
        id: "realism-2",
        text: "Are your delivery milestones realistic with named owners?",
        stageKey: "realism",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
      },
      {
        id: "realism-3",
        text: "Are you evidencing and reporting social value activity, even before a formal strategy is in place?",
        stageKey: "realism",
        tomsTheme: ["work", "economy", "community", "planet", "innovation"],
        ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"],
        helpText: "Capture what you already do and calculate SV£ proxy values using the TOMS framework.",
      },
    ],
  },
];

export const SELF_ASSESSMENT_QUESTIONS: AuditQuestion[] = [
  { id: "sa-1", text: "Have you made a personal commitment to Environmental, Social and Governance (ESG)?", stageKey: "promise", tomsTheme: ["work", "economy", "community", "planet", "innovation"], ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"] },
  { id: "sa-2", text: "Have you worked out the rationale and identified a clear, justified business case?", stageKey: "reason", tomsTheme: ["economy"], ppn002Outcome: ["O1"] },
  { id: "sa-3", text: "Have you defined what success will look like for you?", stageKey: "reason", tomsTheme: ["work", "economy", "community", "planet", "innovation"], ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"] },
  { id: "sa-4", text: "Have you fully researched what is legally required and morally right?", stageKey: "obligations", tomsTheme: ["work"], ppn002Outcome: ["O1", "O5"] },
  { id: "sa-5", text: "Have you created your strategy and delivery processes?", stageKey: "strategy", tomsTheme: ["work", "economy", "community", "planet", "innovation"], ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"] },
  { id: "sa-6", text: "Have you established who will be involved and your cost base?", stageKey: "people-proof", tomsTheme: ["work"], ppn002Outcome: ["O1", "O2", "O5"] },
  { id: "sa-7", text: "Do you have a stakeholder analysis and engagement plan?", stageKey: "engage", tomsTheme: ["community"], ppn002Outcome: ["O7"] },
  { id: "sa-8", text: "Have you appreciated the scale of what is needed?", stageKey: "realism", tomsTheme: ["work", "economy", "community", "planet", "innovation"], ppn002Outcome: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"] },
  { id: "sa-9", text: "Have you identified and analysed your competition?", stageKey: "reason", tomsTheme: ["innovation"], ppn002Outcome: ["O8"] },
  { id: "sa-10", text: "Have you profiled your clients and supply chain?", stageKey: "engage", tomsTheme: ["economy"], ppn002Outcome: ["O2"] },
];

export function getScoreInterpretation(score: number): {
  range: string;
  rag: RAGStatus;
  label: string;
  description: string;
} {
  if (score <= 30) {
    return {
      range: "0–30",
      rag: "red",
      label: "Critical",
      description: "Social value is largely absent or undocumented. Significant bid risk. Urgent action needed across all seven stages.",
    };
  } else if (score <= 55) {
    return {
      range: "31–55",
      rag: "amber",
      label: "Developing",
      description: "Some activity exists but lacks structure, evidence or strategic embedding. Several gaps to address before tendering.",
    };
  } else if (score <= 75) {
    return {
      range: "56–75",
      rag: "amber",
      label: "Amber/Green",
      description: "A reasonable foundation is in place. Strengthen evidence, formalise commitments and close specific TOMS/PPN 002 gaps.",
    };
  } else if (score <= 90) {
    return {
      range: "76–90",
      rag: "green",
      label: "Strong",
      description: "Social value is well-embedded. Maintain momentum, improve reporting rigour and seek innovation opportunities.",
    };
  }
  return {
    range: "91–100",
    rag: "green",
    label: "Outstanding",
    description: "Sector-leading practice. Share your approach, seek accreditation and leverage for competitive advantage in bids.",
  };
}

export function getQuestionRAG(score: number): RAGStatus {
  if (score <= 5) return "red";
  if (score <= 7) return "amber";
  return "green";
}

export function getStageColor(stageKey: string): string {
  const colors: Record<string, string> = {
    promise: "#1A3358",
    reason: "#1E3D6B",
    obligations: "#234A7E",
    strategy: "#2B5A9E",
    "people-proof": "#3670B8",
    engage: "#4A8AD4",
    realism: "#E8A020",
  };
  return colors[stageKey] ?? "#1A3358";
}

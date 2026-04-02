import { BookOpen, ExternalLink, FileText, MessageCircle, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const resources = [
  { title: "Social Value Portal & TOM System", url: "https://www.socialvalueportal.com", icon: ExternalLink },
  { title: "UK Government PPN 002 Model", url: "https://www.gov.uk/government/publications/ppn-002", icon: ExternalLink },
  { title: "Social Value UK", url: "https://www.socialvalueuk.org", icon: ExternalLink },
  { title: "Living Wage Foundation", url: "https://www.livingwage.org.uk", icon: ExternalLink },
  { title: "Disability Confident Scheme", url: "https://www.gov.uk/disability-confident", icon: ExternalLink },
  { title: "B Corp Certification", url: "https://www.bcorporation.net", icon: ExternalLink },
];

const frameworks = [
  {
    title: "National TOMS Framework",
    desc: "5 Themes · 28 Outcomes · 147 Measures · Financial proxy values (SV£) · Backed by 17 official government data sources",
  },
  {
    title: "UK Gov PPN 002 Social Value Model",
    desc: "5 Government Missions · 8 Policy Outcomes · 17 Model Award Criteria · 33 Standard Reporting Metrics · Min 10% weighting in tenders · Mandatory from October 2025",
  },
  {
    title: "PROMISE | PROSPER THC 7-Stage Model",
    desc: "Promise · Reason · Obligations · Strategy · People & Proof · Engage · Realism — A practical business-facing model ensuring social value is embedded in operations, not bolted on.",
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Help & Framework Guide
        </h1>
        <p className="text-muted-foreground">
          Understanding the PROMISE | PROSPER framework and how to use this tool
        </p>
      </div>

      {/* Framework Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Framework Reference
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {frameworks.map((fw) => (
            <div
              key={fw.title}
              className="rounded-lg border p-4"
            >
              <p className="font-semibold text-[#1A3358]">{fw.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{fw.desc}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Scoring Guide */}
      <Card>
        <CardHeader>
          <CardTitle>Scoring Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-3 gap-4 rounded-lg border p-4">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <span className="font-semibold">0–5: Priority Action (Red)</span>
                </div>
                <p className="text-muted-foreground">
                  Social value is absent or undocumented. Urgent attention needed.
                </p>
              </div>
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-amber-500" />
                  <span className="font-semibold">6–7: Developing (Amber)</span>
                </div>
                <p className="text-muted-foreground">
                  Activity exists but needs better structure, evidence or embedding.
                </p>
              </div>
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <span className="font-semibold">8–10: Strength (Green)</span>
                </div>
                <p className="text-muted-foreground">
                  Well-embedded, evidenced and credible. Use as competitive differentiator.
                </p>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <p className="mb-2 font-semibold">What scores mean:</p>
              <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                <p><strong>0</strong> — Haven&apos;t started, know need to begin</p>
                <p><strong>3</strong> — Vague idea, yet to flesh out</p>
                <p><strong>6</strong> — Draft plan, know direction and people</p>
                <p><strong>9</strong> — Fully researched, plan ready to implement</p>
                <p><strong>10</strong> — Fully embedded and evidenced</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Useful Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            {resources.map((r) => (
              <a
                key={r.title}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50"
              >
                <r.icon className="h-4 w-4 shrink-0 text-[#1A3358]" />
                <span>{r.title}</span>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Contact */}
      <Card className="border-[#1A3358]/20 bg-[#1A3358]/5">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="font-semibold text-[#1A3358]">
              Need help with your social value strategy?
            </p>
            <p className="text-sm text-muted-foreground">
              The Heaven Company provides expert ESG and social value consultancy.
            </p>
          </div>
          <a href="mailto:info@theheavencompany.com">
            <Button className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
              <Mail className="mr-2 h-4 w-4" />
              Contact Us
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}

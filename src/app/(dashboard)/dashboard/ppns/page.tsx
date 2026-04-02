import { ChevronDown, ExternalLink, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PpnItem {
  code: string;
  title: string;
  date: string;
  type: "Guidance" | "Policy paper";
}

const sourceUrl =
  "https://www.gov.uk/government/collections/procurement-policy-notes";

const procurementAct2023Ppns: PpnItem[] = [
  { code: "PPN 001", title: "SME and VCSE procurement spend targets", date: "13 February 2025", type: "Guidance" },
  { code: "PPN 002", title: "Taking account of social value in the award of contracts", date: "5 March 2025", type: "Guidance" },
  { code: "PPN 003", title: "The Public Services (Social Value) Act 2012", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 004", title: "Open Book Contract Management", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 005", title: "Reserving below threshold procurements", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 006", title: "Taking account of Carbon Reduction Plans in procurement of major contracts", date: "10 July 2025", type: "Guidance" },
  { code: "PPN 007", title: "Contracts with Russia and Belarus", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 008", title: "Armed Forces Covenant", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 009", title: "Tackling modern slavery in government supply chains", date: "16 October 2025", type: "Guidance" },
  { code: "PPN 011", title: "The Commercial Playbooks", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 012", title: "Security Classifications Policy", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 013", title: "Using standard contracts", date: "25 April 2025", type: "Guidance" },
  { code: "PPN 014", title: "Cyber essentials scheme", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 016", title: "Carbon Reduction Contract Schedule", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 017", title: "Improving transparency of AI use in procurement", date: "17 February 2025", type: "Guidance" },
  { code: "PPN 018", title: "How to take account of a supplier's approach to payment in major contracts", date: "24 April 2025", type: "Guidance" },
  { code: "PPN 019", title: "Requirements to publish on Contracts Finder", date: "31 March 2025", type: "Guidance" },
  { code: "PPN 020", title: "Guidance on data protection legislation", date: "24 April 2025", type: "Guidance" },
  { code: "PPN 021", title: "Payment Spot Checks in Public Sub-Contracts", date: "8 October 2025", type: "Guidance" },
  { code: "PPN 022", title: "Procuring steel in government contracts", date: "26 June 2025", type: "Guidance" },
  { code: "PPN 023", title: "2026 Threshold Amounts", date: "27 November 2025", type: "Guidance" },
];

const pcr2015Ppns: PpnItem[] = [
  { code: "PPN 03/24", title: "Standard Selection Questionnaire (SQ)", date: "27 March 2024", type: "Guidance" },
  { code: "PPN 02/24", title: "Improving Transparency of AI use in Procurement", date: "25 March 2024", type: "Guidance" },
  { code: "PPN 01/24", title: "Carbon Reduction Contract Schedule", date: "18 March 2024", type: "Guidance" },
  { code: "PPN 12/23", title: "North Macedonia accession to GPA and CPV code amendments", date: "19 December 2023", type: "Guidance" },
  { code: "PPN 11/23", title: "New Thresholds", date: "19 December 2023", type: "Guidance" },
  { code: "PPN 10/23", title: "Taking account of bidder approach to payment in major contracts", date: "24 April 2025", type: "Guidance" },
  { code: "PPN 09/23", title: "Updates to the Cyber Essentials Scheme", date: "16 October 2023", type: "Guidance" },
  { code: "PPN 08/23", title: "Using Standard Contracts", date: "1 August 2023", type: "Guidance" },
  { code: "PPN 07/23", title: "Security Classifications Policy", date: "30 June 2023", type: "Guidance" },
  { code: "PPN 06/23", title: "The Commercial Playbooks", date: "20 June 2023", type: "Guidance" },
  { code: "PPN 05/23", title: "Implementing new Free Trade Agreements", date: "25 May 2023", type: "Guidance" },
  { code: "PPN 04/23", title: "Procuring Steel in Government Contracts", date: "11 April 2023", type: "Guidance" },
  { code: "PPN 02/23", title: "Tackling Modern Slavery in Government Supply Chains", date: "25 March 2024", type: "Guidance" },
  { code: "PPN 01/22", title: "Contracts with suppliers from Russia and Belarus", date: "10 August 2022", type: "Guidance" },
  { code: "PPN 10/21", title: "Thresholds and Inclusion of VAT", date: "6 December 2021", type: "Guidance" },
  { code: "PPN 04/21", title: "Applying Exclusions, Conflicts of Interest and Whistleblowing", date: "9 September 2021", type: "Guidance" },
  { code: "PPN 06/21", title: "Taking account of Carbon Reduction Plans", date: "17 April 2023", type: "Guidance" },
  { code: "PPN 02/21", title: "The WTO GPA and the UK-EU TCA", date: "19 February 2021", type: "Policy paper" },
  { code: "PPN 01/21", title: "Procurement in an Emergency", date: "4 February 2021", type: "Policy paper" },
  { code: "PPN 11/20", title: "Reserving below threshold procurements", date: "3 September 2021", type: "Policy paper" },
  { code: "PPN 10/20", title: "Public Procurement after transition period", date: "10 December 2020", type: "Policy paper" },
  { code: "PPN 08/20", title: "Introduction of Find a Tender", date: "23 November 2020", type: "Policy paper" },
  { code: "PPN 06/20", title: "Taking account of social value in central government contracts", date: "24 September 2020", type: "Policy paper" },
];

function PpnList({
  items,
  applicabilityText,
}: {
  items: PpnItem[];
  applicabilityText: string;
}) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <details key={item.code} className="group rounded-lg border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3">
            <div>
              <p className="font-medium text-foreground">
                {item.code}: {item.title}
              </p>
              <p className="text-xs text-muted-foreground">{item.date}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{item.code}</Badge>
              <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </div>
          </summary>
          <div className="border-t bg-muted/20 p-3 text-sm">
            <p className="font-medium text-foreground">GOV.UK Capture</p>
            <div className="mt-2 space-y-1 text-muted-foreground">
              <p><strong>Title:</strong> {item.title}</p>
              <p><strong>Published:</strong> {item.date}</p>
              <p><strong>Type:</strong> {item.type}</p>
              <p><strong>Applies to:</strong> {applicabilityText}</p>
              <p>
                <strong>Official source:</strong>{" "}
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#1A3358] underline"
                >
                  GOV.UK Procurement Policy Notes collection
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </p>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function PpnsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">PPN Reference Library</h1>
          <p className="text-muted-foreground">
            Procurement Policy Notes used for social value and procurement compliance cross-reference.
          </p>
        </div>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted"
        >
          Open GOV.UK Source
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      <Card className="border-blue-200 bg-blue-50/40">
        <CardContent className="flex items-start gap-3 p-4 text-sm text-blue-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            This page mirrors currently relevant entries from the GOV.UK PPN collection.
            Always validate live updates on the official source.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Procurement Act 2023 PPNs (commenced on/after 24 Feb 2025)</CardTitle>
        </CardHeader>
        <CardContent>
          <PpnList
            items={procurementAct2023Ppns}
            applicabilityText="Procurements commenced on or after 24 February 2025."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Public Contract Regulations 2015 PPNs (pre-24 Feb 2025)</CardTitle>
        </CardHeader>
        <CardContent>
          <PpnList
            items={pcr2015Ppns}
            applicabilityText="Procurements commenced before 24 February 2025, or contracts awarded before that date."
          />
        </CardContent>
      </Card>
    </div>
  );
}

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  FileText,
  Shield,
  Target,
  Users,
  Zap,
  CheckCircle2,
  Award,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LandingNav } from "@/components/landing-nav";

const stages = [
  { letter: "P", name: "Promise", desc: "Personal commitment to ESG & ethical business practice", color: "bg-[#1A3358]" },
  { letter: "R", name: "Reason", desc: "Clear, justified business case for social value", color: "bg-[#1E3D6B]" },
  { letter: "O", name: "Obligations", desc: "Legal, moral & regulatory baseline and beyond", color: "bg-[#234A7E]" },
  { letter: "S", name: "Strategy", desc: "Integrated delivery processes and governance", color: "bg-[#2B5A9E]" },
  { letter: "P", name: "People & Proof", desc: "Evidence, data and workforce alignment", color: "bg-[#3670B8]" },
  { letter: "E", name: "Engage", desc: "Stakeholder analysis and supply chain mapping", color: "bg-[#4A8AD4]" },
  { letter: "R", name: "Realism", desc: "Proportionate, achievable commitments", color: "bg-[#E8A020]" },
];

const features = [
  { icon: Target, title: "7-Stage Assessment", desc: "Structured audit across the full PROMISE | PROSPER framework with guided scoring" },
  { icon: BarChart3, title: "Visual Analytics", desc: "Radar charts, RAG indicators and score breakdowns to visualise your social value profile" },
  { icon: Shield, title: "Framework Aligned", desc: "Mapped to National TOMS (5 Themes, 28 Outcomes, 147 Measures) and UK Gov PPN 002" },
  { icon: FileText, title: "PDF Reports", desc: "Professional client-ready reports with full scoring breakdown and priority action plans" },
  { icon: Users, title: "Gap Analysis", desc: "Identify priority areas for development with actionable recommendations" },
  { icon: Zap, title: "Priority Actions", desc: "Auto-generated action plans with owners, deadlines and framework alignment" },
];

const credibilityItems = [
  "Since 2011",
  "Award-winning social value programmes",
  "TOMS & PPN 002 aligned",
  "Veronica Heaven FRSA",
  "Bristol University Press author",
  "Founder — Brief Cases",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1A3358]">
              <span className="text-sm font-bold text-white">H</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-foreground">The Heaven Company</span>
              <span className="ml-2 hidden text-xs text-muted-foreground sm:inline">PROMISE | PROSPER</span>
            </div>
          </div>
          <LandingNav />
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1A3358] via-[#1E3D6B] to-[#234A7E]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(232,160,32,0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(74,138,212,0.1),transparent_60%)]" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <p className="animate-fade-in-up mb-4 text-sm font-medium uppercase tracking-widest text-[#E8A020]">
              Social Value Audit Tool
            </p>
            <h1 className="animate-fade-in-up animation-delay-100 font-serif text-4xl tracking-tight text-white opacity-0 sm:text-5xl lg:text-7xl">
              Measure your social value.
              <br />
              <span className="italic text-[#E8A020]">Prove your impact.</span>
            </h1>
            <p className="animate-fade-in-up animation-delay-200 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-blue-100/80 opacity-0">
              The PROMISE | PROSPER framework helps you assess, evidence and
              strengthen your organisation&apos;s social value — aligned to National
              TOMS and UK Gov PPN 002.
            </p>
            <div className="animate-fade-in-up animation-delay-300 mt-10 flex flex-col items-center justify-center gap-4 opacity-0 sm:flex-row">
              <Link href="/dashboard/audits/new">
                <Button
                  size="lg"
                  className="animate-pulse-glow bg-[#E8A020] px-8 text-white hover:bg-[#D4911C]"
                >
                  Start your audit <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/25 bg-white/5 text-white hover:bg-white/10"
                >
                  See how it works
                </Button>
              </Link>
            </div>
          </div>

          {/* Stage pills */}
          <div className="animate-fade-in-up animation-delay-400 mx-auto mt-16 flex max-w-3xl flex-wrap items-center justify-center gap-2 opacity-0">
            {stages.map((s, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 rounded-full ${s.color} px-4 py-2 text-sm text-white shadow-lg transition-transform hover:scale-105`}
              >
                <span className="font-bold">{s.letter}</span>
                <span className="hidden sm:inline">{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credibility Bar */}
      <section className="bg-[#1E3D6B] py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4">
          {credibilityItems.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              {i > 0 && <span className="hidden text-blue-300/40 sm:inline">•</span>}
              <span className="text-xs font-medium text-blue-100/70">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Pain Point */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="border-l-4 border-[#1A3358] py-8 pl-8 text-left">
            <blockquote className="font-serif text-2xl leading-relaxed text-foreground sm:text-3xl">
              &ldquo;How do I demonstrate ESG credibility — without it hurting
              my profitability?&rdquo;
            </blockquote>
            <p className="mt-4 text-sm text-muted-foreground">
              The question every responsible business leader is asking right now.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works - 7 Stages */}
      <section id="how-it-works" className="bg-muted/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-[#E8A020]">
              The Framework
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              PROMISE | PROSPER — 7 Stages of Social Value
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              A practical business-facing model ensuring social value is embedded
              in operations, not bolted on. Devised by Veronica Heaven and published
              in The Sustainability Blueprint.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map((stage, i) => (
              <Card
                key={i}
                className={`group relative overflow-hidden border-0 transition-all hover:-translate-y-1 hover:shadow-xl ${
                  i === stages.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className={`absolute left-0 top-0 h-full w-1 ${stage.color}`} />
                <CardContent className="p-6">
                  <div
                    className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${stage.color} text-white`}
                  >
                    <span className="text-lg font-bold">{stage.letter}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{stage.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{stage.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-medium uppercase tracking-widest text-[#E8A020]">
              What You Get
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              Everything you need to audit social value
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1A3358]/10">
                  <f.icon className="h-6 w-6 text-[#1A3358]" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Framework Alignment */}
      <section className="bg-muted/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-[#E8A020]">
                Framework Alignment
              </p>
              <h2 className="mt-3 font-serif text-3xl tracking-tight text-foreground">
                Aligned to the frameworks that matter
              </h2>
              <p className="mt-4 text-muted-foreground">
                Every question in the PROMISE | PROSPER audit maps directly to
                both the National TOMS Framework and the UK Government Social
                Value Model PPN 002, mandatory from October 2025.
              </p>
              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                  <div>
                    <p className="font-medium">National TOMS</p>
                    <p className="text-sm text-muted-foreground">5 Themes · 28 Outcomes · 147 Measures · Financial proxy values (SV£)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                  <div>
                    <p className="font-medium">UK Gov PPN 002</p>
                    <p className="text-sm text-muted-foreground">5 Missions · 8 Policy Outcomes · Mandatory from Oct 2025 · Min 10% weighting in tenders</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: Award, label: "TOMS Aligned", count: "147 measures" },
                  { icon: Shield, label: "PPN 002 Ready", count: "8 outcomes" },
                  { icon: BookOpen, label: "Published Framework", count: "Bristol Uni Press" },
                  { icon: Target, label: "7-Stage Model", count: "25+ questions" },
                ].map((item, i) => (
                  <Card key={i} className="border border-border/50 text-center">
                    <CardContent className="p-6">
                      <item.icon className="mx-auto h-8 w-8 text-[#1A3358]" />
                      <p className="mt-3 font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.count}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-[#1A3358] py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="font-serif text-3xl tracking-tight text-white sm:text-4xl">
            Ready to measure your social value?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-blue-100/70">
            A straight-talking assessment — no jargon, no complexity. Just clear,
            actionable insight into your social value strengths and priorities.
          </p>
          <div className="mt-8">
            <Link href="/dashboard/audits/new">
              <Button size="lg" className="bg-[#E8A020] px-8 text-white hover:bg-[#D4911C]">
                Start your free audit <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-[#1A3358]">
              <span className="text-xs font-bold text-white">H</span>
            </div>
            <span className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} The Heaven Company. All rights reserved.
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            PROMISE | PROSPER™ is a registered framework of The Heaven Company.
          </p>
        </div>
      </footer>
    </div>
  );
}

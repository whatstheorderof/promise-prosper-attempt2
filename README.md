# PROMISE | PROSPER — Social Value Audit Tool

A Social Value Audit platform built on The Heaven Company's PROMISE | PROSPER framework, established by Veronica Heaven in *The Sustainability Blueprint*. Assess, measure, and strengthen your organisation's social value — aligned to the National TOMS Framework and UK Gov PPN 002.

## Tech Stack

- **Frontend:** Next.js 16 (App Router) + React 19 + TypeScript
- **UI Components:** shadcn/ui + TailwindCSS
- **Database:** Convex (real-time)
- **Authentication & Billing:** Clerk
- **Charts:** Recharts (Radar/Spider chart, Score Gauges)
- **PDF Export:** Browser print-to-PDF with optimised print styles
- **Hosting:** Vercel + GitHub

## Features

- **7-Stage Assessment** — Guided audit across Promise, Reason, Obligations, Strategy, People & Proof, Engage, Realism
- **Scoring System** — 0–10 per question with RAG (Red/Amber/Green) status
- **Framework Alignment** — Every question maps to TOMS themes and PPN 002 outcomes
- **Visual Analytics** — Radar/Spider chart, score gauges, progress bars
- **Gap Analysis** — Key strengths, priority weaknesses, actionable recommendations
- **PDF Reports** — Professional client-ready reports with full scoring breakdown
- **CRM-style Dashboard** — Overview stats, audit management, reports
- **Billing Ready** — Free/Pro/Enterprise tier structure prepared for Clerk billing

## Getting Started

### Prerequisites

- Node.js 18+
- npm
- A [Convex](https://convex.dev) account
- A [Clerk](https://clerk.com) account

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.local` and fill in your credentials:

```
NEXT_PUBLIC_CONVEX_URL=your_convex_url
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Set up Convex

```bash
npx convex dev
```

This will prompt you to create a new project or link an existing one. It generates the `convex/_generated` types needed for the database functions.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx                          # Landing/marketing page
│   ├── layout.tsx                        # Root layout with providers
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/       # Clerk sign-in
│   │   └── sign-up/[[...sign-up]]/       # Clerk sign-up
│   └── (dashboard)/
│       └── dashboard/
│           ├── page.tsx                  # Dashboard overview
│           ├── audits/
│           │   ├── page.tsx              # Audit list
│           │   ├── new/page.tsx          # Create new audit
│           │   └── [id]/
│           │       ├── page.tsx          # Audit form (7 stages)
│           │       ├── results/page.tsx  # Results & visualisation
│           │       └── report/page.tsx   # PDF report preview
│           ├── reports/page.tsx          # Reports overview
│           ├── billing/page.tsx          # Billing & plans
│           ├── settings/page.tsx         # Account settings
│           └── help/page.tsx             # Framework guide
├── components/
│   ├── ui/                               # shadcn/ui components
│   ├── dashboard/
│   │   ├── sidebar.tsx                   # Collapsible sidebar nav
│   │   └── header.tsx                    # Top header with search
│   ├── charts/
│   │   ├── radar-chart.tsx               # Social value radar/spider chart
│   │   └── score-gauge.tsx               # Circular score gauge
│   └── providers.tsx                     # Clerk + Convex + Tooltip providers
├── lib/
│   ├── utils.ts                          # shadcn utilities
│   └── audit-data.ts                     # Framework data (stages, questions, TOMS, PPN 002)
└── proxy.ts                               # Clerk `clerkMiddleware` (Next proxy / middleware)
convex/
├── schema.ts                             # Database schema
├── users.ts                              # User CRUD
├── audits.ts                             # Audit CRUD
├── responses.ts                          # Audit response management
├── stageScores.ts                        # Stage score aggregation
└── actionItems.ts                        # Priority action items
```

## Framework Reference

### PROMISE | PROSPER 7-Stage Model

| Stage | Focus |
|-------|-------|
| **P**romise | Personal ESG commitment |
| **R**eason | Business case & rationale |
| **O**bligations | Legal, moral & regulatory baseline |
| **S**trategy | Integrated delivery & governance |
| **P**eople & Proof | Workforce, evidence & data |
| **E**ngage | Stakeholders & supply chain |
| **R**ealism | Proportionate, achievable goals |

### Scoring

| Score | RAG | Meaning |
|-------|-----|---------|
| 0–30 | Red | Critical — urgent action needed |
| 31–55 | Amber | Developing — gaps to address |
| 56–75 | Amber/Green | Foundation in place — close gaps |
| 76–90 | Green | Strong — maintain & innovate |
| 91–100 | Green | Outstanding — sector-leading |

## Deployment (GitHub + Vercel)

### 1. Push to GitHub

Create a new empty repository on [GitHub](https://github.com/new) (no README, or you can replace later). From this project folder:

```bash
git add -A
git commit -m "Initial commit"   # skip if you already committed
git branch -M main
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

Use SSH (`git@github.com:…`) instead of HTTPS if you prefer.

### 2. Convex (production)

1. In the [Convex dashboard](https://dashboard.convex.dev/), ensure you have a **production** deployment for this project.
2. Open that deployment’s **Settings → General** and generate a **Production deploy key**.
3. You will paste it into Vercel in the next step as `CONVEX_DEPLOY_KEY` (Production only, per [Convex + Vercel](https://docs.convex.dev/production/hosting/vercel)).

### 3. Vercel

1. Sign in at [vercel.com](https://vercel.com) and click **Add New → Project**.
2. **Import** your GitHub repository.
3. **Build command:** `npm run build:vercel`  
   This runs `npx convex deploy -y` (non-interactive; required on Vercel) plus `next build`, wiring **`NEXT_PUBLIC_CONVEX_URL`** for the client. **`CONVEX_DEPLOY_KEY`** must be set on Vercel (Production) or the deploy step will fail.
4. **Environment variables** (match your local `.env.local` where applicable):

   | Name | Environment | Notes |
   |------|-------------|--------|
   | `CONVEX_DEPLOY_KEY` | Production | Production deploy key from Convex (see step 2). For Preview deployments, add a separate Preview deploy key per Convex docs. |
   | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | All | From Clerk. |
   | `CLERK_SECRET_KEY` | All | From Clerk. |
   | `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | All | e.g. `/sign-in` |
   | `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | All | e.g. `/sign-up` |
   | `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | All | e.g. `/dashboard` |
   | `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | All | e.g. `/dashboard` |
   | `NEXT_PUBLIC_OPENROUTER_API_KEY` | All | Optional; only if you use AI features. |

   Do **not** commit `.env.local`. After the first successful production build, Convex + Vercel wiring sets `NEXT_PUBLIC_CONVEX_URL` during the build when using `build:vercel`; you do not need to set it manually unless you choose a different workflow.

5. Deploy. Each push to `main` will rebuild and redeploy.

### 4. Clerk

In the [Clerk dashboard](https://dashboard.clerk.com/), add your Vercel URL under **Domains** (or **Allowed origins / redirect URLs**, depending on your Clerk version). Some Clerk features work best with a **custom domain** rather than the default `*.vercel.app` name; plan for that before going live.

### CLI alternative

```bash
npx vercel
```

Link the project once; still set the same environment variables in the Vercel project settings.

## License

PROMISE | PROSPER™ is a registered framework of The Heaven Company.

© 2026 The Heaven Company. All rights reserved.

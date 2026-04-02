"use client";

import { CreditCard, Check, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Free",
    price: "£0",
    period: "/month",
    description: "Get started with social value auditing",
    features: [
      "Up to 3 audits",
      "Basic scoring & RAG status",
      "PDF export",
      "7-stage PROMISE|PROSPER framework",
    ],
    current: true,
  },
  {
    name: "Pro",
    price: "£49",
    period: "/month",
    description: "For consultants and growing teams",
    features: [
      "Unlimited audits",
      "Full TOMS & PPN 002 mapping",
      "Branded PDF reports",
      "Priority action plans",
      "Historical comparison",
      "Email support",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For organisations with complex needs",
    features: [
      "Everything in Pro",
      "Multi-user access",
      "Custom branding",
      "API access",
      "Dedicated account manager",
      "SLA guarantee",
    ],
  },
];

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground">
          Manage your subscription and billing
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Current Plan
            </CardTitle>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">Free Plan</p>
              <p className="text-sm text-muted-foreground">
                2 of 3 audits used
              </p>
            </div>
            <Button className="bg-[#E8A020] text-white hover:bg-[#D4911C]">
              Upgrade <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={
              plan.highlighted
                ? "border-2 border-[#E8A020] shadow-lg"
                : plan.current
                  ? "border-2 border-[#1A3358]"
                  : ""
            }
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {plan.current && (
                  <Badge
                    variant="secondary"
                    className="bg-[#1A3358] text-white"
                  >
                    Current
                  </Badge>
                )}
                {plan.highlighted && (
                  <Badge
                    variant="secondary"
                    className="bg-[#E8A020] text-white"
                  >
                    Popular
                  </Badge>
                )}
              </div>
              <div className="mt-2">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {plan.description}
              </p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Check className="h-4 w-4 text-green-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className={`mt-6 w-full ${
                  plan.highlighted
                    ? "bg-[#E8A020] text-white hover:bg-[#D4911C]"
                    : plan.current
                      ? "bg-[#1A3358] text-white hover:bg-[#1A3358]/90"
                      : ""
                }`}
                variant={
                  plan.highlighted || plan.current ? "default" : "outline"
                }
                disabled={plan.current}
              >
                {plan.current
                  ? "Current Plan"
                  : plan.name === "Enterprise"
                    ? "Contact Sales"
                    : "Upgrade"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

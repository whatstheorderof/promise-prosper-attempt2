"use client";

interface ScoreGaugeProps {
  score: number;
  maxScore: number;
  size?: number;
  label?: string;
}

export function ScoreGauge({
  score,
  maxScore,
  size = 160,
  label,
}: ScoreGaugeProps) {
  const percentage = (score / maxScore) * 100;
  const circumference = 2 * Math.PI * 60;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getColor = () => {
    if (percentage <= 30) return "#DC2626";
    if (percentage <= 55) return "#F59E0B";
    if (percentage <= 75) return "#F59E0B";
    if (percentage <= 90) return "#16A34A";
    return "#16A34A";
  };

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox="0 0 140 140">
        <circle
          cx="70"
          cy="70"
          r="60"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="10"
        />
        <circle
          cx="70"
          cy="70"
          r="60"
          fill="none"
          stroke={getColor()}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 70 70)"
          className="transition-all duration-1000 ease-out"
        />
        <text
          x="70"
          y="62"
          textAnchor="middle"
          className="text-3xl font-bold"
          fill="#1A3358"
          fontSize="28"
          fontWeight="bold"
        >
          {score}
        </text>
        <text
          x="70"
          y="82"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="12"
        >
          /{maxScore}
        </text>
      </svg>
      {label && (
        <p className="mt-1 text-sm font-medium text-muted-foreground">
          {label}
        </p>
      )}
    </div>
  );
}

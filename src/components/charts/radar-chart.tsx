"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface RadarChartData {
  stage: string;
  score: number;
  fullMark: number;
}

interface SocialValueRadarProps {
  data: RadarChartData[];
}

export function SocialValueRadar({ data }: SocialValueRadarProps) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis
          dataKey="stage"
          tick={{ fill: "#1A3358", fontSize: 12, fontWeight: 600 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 10]}
          tick={{ fill: "#94a3b8", fontSize: 10 }}
          tickCount={6}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#fff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
          }}
          formatter={(value) => [`${value}/10`, "Score"]}
        />
        <Radar
          name="Score"
          dataKey="score"
          stroke="#1A3358"
          fill="#1A3358"
          fillOpacity={0.2}
          strokeWidth={2}
          dot={{ r: 4, fill: "#E8A020", stroke: "#1A3358", strokeWidth: 2 }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}

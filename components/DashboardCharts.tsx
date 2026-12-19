"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

const DONUT_COLORS = ["#10b981", "#f59e0b", "#f43f5e"];

interface DashboardChartsProps {
  topicStats: {
    topicId: string;
    topic: string;
    mastery: number;
    accuracy: number;
  }[];
  difficultyBreakdown: { name: string; value: number }[];
}

export function DashboardCharts({
  topicStats,
  difficultyBreakdown,
}: DashboardChartsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-base">Accuracy per Topic (%)</CardTitle>
          </CardHeader>
          <CardContent>
            {topicStats.length === 0 ? (
              <p className="text-xs text-muted py-16 text-center">
                Submit exercises to see topic accuracy charts.
              </p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topicStats}>
                    <XAxis dataKey="topic" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-elevated)",
                        borderColor: "var(--border-subtle)",
                        borderRadius: "12px",
                        color: "var(--text-primary)",
                      }}
                    />
                    <Bar dataKey="accuracy" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Difficulty Solved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {difficultyBreakdown.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                      borderRadius: "12px",
                      color: "var(--text-primary)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Topic Mastery Radar</CardTitle>
        </CardHeader>
        <CardContent>
          {topicStats.length < 3 ? (
            <p className="text-xs text-muted py-12 text-center">
              Practise across 3+ topics to unlock the mastery radar.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={topicStats}>
                  <PolarGrid stroke="var(--border-strong)" />
                  <PolarAngleAxis
                    dataKey="topic"
                    stroke="#94a3b8"
                    fontSize={11}
                  />
                  <Radar
                    dataKey="mastery"
                    stroke="#8b5cf6"
                    fill="#6366f1"
                    fillOpacity={0.3}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-elevated)",
                      borderColor: "var(--border-subtle)",
                      borderRadius: "12px",
                      color: "var(--text-primary)",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

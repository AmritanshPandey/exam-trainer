"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, TrendingUp, Target, ArrowRight } from "lucide-react";

type HealthStatus = "checking" | "ok" | "error";

function ModelStatusChip() {
  const [status, setStatus] = useState<HealthStatus>("checking");
  const [model, setModel] = useState<string>("");

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        setModel(d.model ?? "");
        setStatus(d.ok ? "ok" : "error");
      })
      .catch(() => setStatus("error"));
  }, []);

  const dot =
    status === "checking"
      ? "bg-zinc-400 animate-pulse"
      : status === "ok"
      ? "bg-green-500"
      : "bg-red-500";

  const label =
    status === "checking"
      ? "Checking AI…"
      : status === "ok"
      ? `AI ready · ${model}`
      : "AI offline";

  return (
    <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {label}
    </div>
  );
}
import { ProgressBar } from "@/components/ProgressBar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TopicSkill } from "@/types";

async function fetchSkills(): Promise<TopicSkill[]> {
  try {
    const res = await fetch("/api/skills");
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default function DashboardPage() {
  const [skills, setSkills] = useState<TopicSkill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSkills()
      .then(setSkills)
      .finally(() => setLoading(false));
  }, []);

  const totalAttempts = skills.reduce((s, t) => s + t.attempts, 0);
  const overallAccuracy =
    skills.length > 0
      ? skills.reduce((s, t) => s + t.accuracy * t.attempts, 0) /
        Math.max(totalAttempts, 1)
      : null;

  const weakTopics = [...skills]
    .sort((a, b) => b.weaknessScore - a.weaknessScore)
    .slice(0, 5);

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-4xl px-4 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
                GMAT Trainer
              </h1>
              <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                AI-powered adaptive practice for GMAT Focus Edition
              </p>
            </div>
            <ModelStatusChip />
          </div>
        </motion.div>

        {/* Stats row */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="flex flex-col items-center gap-2 py-6">
            <Target className="h-5 w-5 text-blue-500" />
            <div className="text-xs text-zinc-500">Overall Accuracy</div>
            <div className="text-lg font-bold text-zinc-900">
              {loading
                ? "—"
                : overallAccuracy !== null
                ? `${(overallAccuracy * 100).toFixed(1)}%`
                : "No data yet"}
            </div>
          </Card>
          <Card className="flex flex-col items-center gap-2 py-6">
            <BookOpen className="h-5 w-5 text-purple-500" />
            <div className="text-xs text-zinc-500">Total Attempts</div>
            <div className="text-lg font-bold text-zinc-900">
              {loading ? "—" : String(totalAttempts)}
            </div>
          </Card>
          <Card className="flex flex-col items-center gap-2 py-6">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <div className="text-xs text-zinc-500">Topics Tracked</div>
            <div className="text-lg font-bold text-zinc-900">
              {loading ? "—" : String(skills.length)}
            </div>
          </Card>
        </div>

        {/* Weak areas */}
        <Card className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-zinc-800">
            Weak Areas
          </h2>
          {loading ? (
            <p className="text-sm text-zinc-400">Loading…</p>
          ) : weakTopics.length === 0 ? (
            <p className="text-sm text-zinc-400">
              Complete some practice questions to see your weak areas.
            </p>
          ) : (
            <div className="space-y-4">
              {weakTopics.map((skill) => (
                <div key={skill.topic}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-zinc-700">
                      {skill.topic}
                    </span>
                    <span className="text-zinc-500">
                      {skill.attempts} attempt
                      {skill.attempts !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <ProgressBar
                    value={skill.accuracy * 100}
                    label="Accuracy"
                    color={
                      skill.accuracy >= 0.75
                        ? "green"
                        : skill.accuracy >= 0.5
                        ? "amber"
                        : "red"
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center"
        >
          <Link href="/practice">
            <Button className="flex items-center gap-2 px-8 py-3 text-base font-semibold">
              Start Practice
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </main>
  );
}



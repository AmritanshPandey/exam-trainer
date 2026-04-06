"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, TrendingUp, Target, ArrowRight } from "lucide-react";
import { ProgressBar } from "@/components/ProgressBar";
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
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            GMAT Trainer
          </h1>
          <p className="mt-1 text-zinc-500 dark:text-zinc-400">
            AI-powered adaptive practice for GMAT Focus Edition
          </p>
        </motion.div>

        {/* Stats row */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Target className="h-5 w-5 text-blue-500" />}
            label="Overall Accuracy"
            value={
              loading
                ? "—"
                : overallAccuracy !== null
                ? `${(overallAccuracy * 100).toFixed(1)}%`
                : "No data yet"
            }
          />
          <StatCard
            icon={<BookOpen className="h-5 w-5 text-purple-500" />}
            label="Total Attempts"
            value={loading ? "—" : String(totalAttempts)}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5 text-green-500" />}
            label="Topics Tracked"
            value={loading ? "—" : String(skills.length)}
          />
        </div>

        {/* Weak areas */}
        <div className="mb-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-semibold text-zinc-800 dark:text-zinc-100">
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
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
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
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center"
        >
          <Link
            href="/practice"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700 active:scale-95"
          >
            Start Practice
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="rounded-xl bg-zinc-100 p-2 dark:bg-zinc-800">{icon}</div>
      <div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
        <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {value}
        </p>
      </div>
    </div>
  );
}

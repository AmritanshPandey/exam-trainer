"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ProgressBar";
import { OptionsList } from "@/components/OptionsList";
import { Question } from "@/types";

const SECTIONS = ["Quantitative", "Verbal", "Data Insights"];
const DIFFICULTIES = ["easy", "medium", "hard"];

export default function TestPage() {
  const [step, setStep] = useState<"setup" | "loading" | "test" | "results">("setup");
  const [section, setSection] = useState(SECTIONS[0]);
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]);
  const [count, setCount] = useState(10);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function startTest() {
    setStep("loading");
    setError(null);
    try {
      const res = await fetch("/api/generate/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, topic, difficulty, count }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setQuestions(data);
      setAnswers(Array(data.length).fill(null));
      setCurrent(0);
      setStep("test");
    } catch (e: any) {
      setError(e.message || "Failed to start test");
      setStep("setup");
    }
  }

  function handleSelect(option: string) {
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = option;
      return next;
    });
  }

  function nextQuestion() {
    setCurrent((c) => Math.min(c + 1, questions.length - 1));
  }
  function prevQuestion() {
    setCurrent((c) => Math.max(c - 1, 0));
  }
  function finishTest() {
    setStep("results");
  }

  // --- UI ---
  if (step === "setup") {
    return (
      <main className="max-w-xl mx-auto py-10 px-4">
        <Card>
          <h1 className="text-2xl font-bold mb-4">Start a New Test</h1>
          <div className="mb-3">
            <label className="block mb-1 font-medium">Section</label>
            <select value={section} onChange={e => setSection(e.target.value)} className="w-full rounded border px-2 py-1">
              {SECTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label className="block mb-1 font-medium">Topic</label>
            <input value={topic} onChange={e => setTopic(e.target.value)} className="w-full rounded border px-2 py-1" placeholder="e.g. Algebra" />
          </div>
          <div className="mb-3">
            <label className="block mb-1 font-medium">Difficulty</label>
            <select value={difficulty} onChange={e => setDifficulty(e.target.value)} className="w-full rounded border px-2 py-1">
              {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="mb-3">
            <label className="block mb-1 font-medium">Number of Questions</label>
            <input type="number" min={1} max={50} value={count} onChange={e => setCount(Number(e.target.value))} className="w-full rounded border px-2 py-1" />
          </div>
          {error && <div className="text-red-600 mb-2">{error}</div>}
          <Button onClick={startTest} className="w-full mt-2">Start Test</Button>
        </Card>
      </main>
    );
  }

  if (step === "loading") {
    return (
      <main className="max-w-xl mx-auto py-10 px-4">
        <Card>
          <h1 className="text-xl font-bold mb-2">Generating Questions…</h1>
          <ProgressBar value={100} label="Generating" />
        </Card>
      </main>
    );
  }

  if (step === "test" && questions.length > 0) {
    const q = questions[current];
    return (
      <main className="max-w-xl mx-auto py-10 px-4">
        <Card>
          <div className="mb-2 flex justify-between items-center">
            <div className="text-xs text-zinc-500">Question {current + 1} / {questions.length}</div>
            <ProgressBar value={((current + 1) / questions.length) * 100} />
          </div>
          <div className="mb-4 font-medium">{q.question}</div>
          <OptionsList
            options={q.options}
            selected={answers[current]}
            correct={step === "results" ? q.correctAnswer : null}
            onSelect={handleSelect}
            disabled={!!answers[current]}
          />
          <div className="flex gap-2 mt-6">
            <Button onClick={prevQuestion} disabled={current === 0}>Previous</Button>
            {current < questions.length - 1 ? (
              <Button onClick={nextQuestion} disabled={!answers[current]}>Next</Button>
            ) : (
              <Button onClick={finishTest} disabled={answers.some(a => !a)}>Finish & See Results</Button>
            )}
          </div>
        </Card>
      </main>
    );
  }


  if (step === "results") {
    const correct = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const percent = Math.round((correct / questions.length) * 100);
    let emoji = "😐";
    let badgeColor = "bg-yellow-100 text-yellow-800";
    if (percent === 100) {
      emoji = "🎉";
      badgeColor = "bg-green-100 text-green-800";
    } else if (percent >= 80) {
      emoji = "😃";
      badgeColor = "bg-green-100 text-green-800";
    } else if (percent >= 60) {
      emoji = "🙂";
      badgeColor = "bg-blue-100 text-blue-800";
    } else if (percent >= 40) {
      emoji = "😅";
      badgeColor = "bg-yellow-100 text-yellow-800";
    } else {
      emoji = "😢";
      badgeColor = "bg-red-100 text-red-800";
    }
    return (
      <main className="max-w-xl mx-auto py-10 px-4">
        <Card>
          <div className="flex flex-col items-center mb-4">
            <span className="text-5xl mb-2">{emoji}</span>
            <span className={`px-4 py-1 rounded-full text-lg font-bold mb-2 ${badgeColor}`}>
              {percent}%
            </span>
            <div className="text-xl font-bold mb-1">{correct} / {questions.length} correct</div>
            <div className="text-sm text-zinc-600 mb-2">
              {questions.length - correct} incorrect
            </div>
            <ProgressBar value={percent} label="Accuracy" color="green" />
          </div>
          <div className="mt-6">
            {questions.map((q, i) => (
              <div key={i} className="mb-6">
                <div className="mb-1 font-medium">Q{i + 1}: {q.question}</div>
                <OptionsList
                  options={q.options}
                  selected={answers[i]}
                  correct={q.correctAnswer}
                  onSelect={() => {}}
                  disabled
                />
                <div className="mt-1 text-xs text-zinc-600">Explanation: {q.explanation}</div>
              </div>
            ))}
          </div>
          <Button className="mt-4" onClick={() => setStep("setup")}>Start New Test</Button>
        </Card>
      </main>
    );
  }

  return null;
}

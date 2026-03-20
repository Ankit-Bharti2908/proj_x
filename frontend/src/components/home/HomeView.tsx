"use client";

import { useState } from "react";
import { useAppStore } from "@/stores/appStore";
import { useGamificationStore } from "@/stores/gamificationStore";
import { useContentStore } from "@/stores/contentStore";
import { MODES } from "@/lib/constants";
import styles from "./HomeView.module.css";

const FALLBACK_SUGGESTIONS = [
  { title: "Help me study for my calculus test", desc: "Practice derivatives & integrals" },
  { title: "Explain photosynthesis step by step", desc: "Visual breakdown with diagrams" },
  { title: "Quiz me on the French Revolution", desc: "10 questions with explanations" },
  { title: "Create study notes for cell biology", desc: "Organized by key concepts" },
];

function getDynamicSuggestions(
  quizzes: { title: string; best_score: number | null; question_count: number }[],
  flashcards: { title: string; card_count: number; mastered_count: number }[],
  stats: { quizzesCompleted: number },
  streak: { current: number; todayActive: boolean },
  unlockedIds: string[]
): { title: string; desc: string }[] {
  const suggestions: { title: string; desc: string }[] = [];

  // Unfinished quiz
  const untaken = quizzes.find((q) => q.best_score === null);
  if (untaken) {
    suggestions.push({ title: `Take the ${untaken.title} quiz`, desc: `${untaken.question_count} questions waiting for you` });
  }

  // Flashcard review due
  const reviewDue = flashcards.find((f) => f.mastered_count < f.card_count);
  if (reviewDue) {
    suggestions.push({ title: `Review ${reviewDue.title}`, desc: `${reviewDue.card_count - reviewDue.mastered_count} cards still learning` });
  }

  // Achievement-driven
  if (!unlockedIds.includes("quiz_10") && stats.quizzesCompleted >= 7) {
    suggestions.push({ title: "Complete 3 more quizzes", desc: "You're close to the Quiz Champion achievement!" });
  }

  // Streak at risk
  if (streak.current > 0 && !streak.todayActive) {
    suggestions.push({ title: "Keep your streak alive!", desc: `${streak.current}-day streak at risk. Do any activity.` });
  }

  // Fill with fallbacks
  let idx = 0;
  while (suggestions.length < 4 && idx < FALLBACK_SUGGESTIONS.length) {
    if (!suggestions.find((s) => s.title === FALLBACK_SUGGESTIONS[idx].title)) {
      suggestions.push(FALLBACK_SUGGESTIONS[idx]);
    }
    idx++;
  }

  return suggestions.slice(0, 4);
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning, Sarah!";
  if (hour < 17) return "Good afternoon, Sarah!";
  return "Good evening, Sarah!";
}

function getSubtitle(streak: number, dailyCompleted: number, dailyTarget: number): string {
  if (dailyCompleted >= dailyTarget) return "Daily goal complete! Keep the momentum going.";
  if (streak > 7) return `${streak}-day streak and counting! What shall we tackle?`;
  if (streak > 1) return `${streak}-day streak! Your AI study companion is ready.`;
  return "Your AI study companion — ask questions, take quizzes, generate notes, and master any subject.";
}

export default function HomeView() {
  const [inputValue, setInputValue] = useState("");
  const { selectedMode, setSelectedMode, startChat } = useAppStore();
  const { streak, dailyGoal, stats, unlockedAchievements } = useGamificationStore();
  const { quizzes, flashcards } = useContentStore();
  const suggestions = getDynamicSuggestions(
    quizzes, flashcards, stats, streak,
    unlockedAchievements.map((a) => a.id)
  );

  const handleSubmit = (text?: string) => {
    const value = text || inputValue;
    if (!value.trim()) return;
    startChat();
  };

  const goalCircles = Array.from({ length: dailyGoal.target }, (_, i) => i < dailyGoal.completed);

  return (
    <div className={styles.homeView}>
      <div className={styles.glow} />

      <div className={styles.greeting}>
        <span className={styles.greetingText}>{getGreeting()}</span>
      </div>

      <p className={styles.subtitle}>
        {getSubtitle(streak.current, dailyGoal.completed, dailyGoal.target)}
      </p>

      {/* Daily Goal Widget */}
      <div className={styles.dailyGoal}>
        <div className={styles.dailyGoalInfo}>
          <span className={styles.dailyGoalLabel}>
            Daily Goal: {dailyGoal.completed} of {dailyGoal.target}
          </span>
          <div className={styles.goalCircles}>
            {goalCircles.map((filled, i) => (
              <div
                key={i}
                className={`${styles.goalCircle} ${filled ? styles.goalCircleFilled : ""}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Social proof */}
      <div className={styles.socialProof}>
        <span className={styles.liveDot} />
        2,847 students studying right now
      </div>

      <div className={styles.inputWrapper}>
        <input
          className={styles.input}
          placeholder="Ask anything, or pick a mode below..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          aria-label="Ask a question or enter a topic"
        />
        <button
          className={styles.sendBtn}
          onClick={() => handleSubmit()}
          aria-label="Send message"
        >
          ↑
        </button>
      </div>

      <div className={styles.modes} role="group" aria-label="Conversation modes">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            className={`${styles.modeChip} ${selectedMode === mode.id ? styles.modeChipActive : ""}`}
            onClick={() => setSelectedMode(mode.id === selectedMode ? null : mode.id)}
          >
            <span>{mode.icon}</span> {mode.label}
          </button>
        ))}
      </div>

      <div className={styles.suggestions}>
        {suggestions.map((s, i) => (
          <div key={i} className={styles.suggestion} onClick={() => handleSubmit(s.title)}>
            <div className={styles.suggestionTitle}>{s.title}</div>
            <div className={styles.suggestionDesc}>{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { useContentStore } from "@/stores/contentStore";
import { useGamificationStore, XP_REWARDS } from "@/stores/gamificationStore";
import Confetti from "../ui/Confetti";
import Skeleton from "../ui/Skeleton";
import styles from "./QuizContent.module.css";

interface QuizContentProps {
  onDone?: () => void;
}

export default function QuizContent({ onDone }: QuizContentProps) {
  const { activeQuiz, quizAttemptHistory } = useContentStore();
  const questions = activeQuiz || [];
  const attemptHistory = quizAttemptHistory.filter((a) => a.quizId === "current");

  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showTheory, setShowTheory] = useState(false);
  const [hints, setHints] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);

  // Score counter animation (C6)
  const targetPct = useRef(0);
  useEffect(() => {
    if (!finished) return;
    targetPct.current = Math.round((score / questions.length) * 100);
    let current = 0;
    const interval = setInterval(() => {
      current += Math.ceil(targetPct.current / 30);
      if (current >= targetPct.current) {
        current = targetPct.current;
        clearInterval(interval);
      }
      setDisplayPct(current);
    }, 20);
    return () => clearInterval(interval);
  }, [finished, score, questions.length]);

  if (questions.length === 0) {
    return (
      <div className={styles.quizContainer}>
        <Skeleton width="100%" height={6} borderRadius={100} />
        <div style={{ marginTop: 24 }}><Skeleton width={120} height={12} /></div>
        <div style={{ marginTop: 12 }}><Skeleton width="90%" height={20} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} width="100%" height={52} borderRadius={12} />
          ))}
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const letters = ["A", "B", "C", "D"];

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);
    if (idx === q.correct) {
      setScore((s) => s + 1);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1500);
      useGamificationStore.getState().awardXP(XP_REWARDS.quiz_correct, "quiz_correct");
    }
  };

  const nextQuestion = () => {
    if (currentQ >= questions.length - 1) {
      setFinished(true);
      const isPerfect = score + (selected === questions[currentQ].correct ? 1 : 0) === questions.length;
      const xpAmount = isPerfect ? XP_REWARDS.quiz_perfect : XP_REWARDS.quiz_complete;
      useGamificationStore.getState().awardXP(xpAmount, isPerfect ? "quiz_perfect" : "quiz_complete");
      useGamificationStore.getState().recordQuizComplete(score, questions.length);
      // Record quiz attempt for history
      const finalScore = score + (selected === questions[currentQ].correct ? 1 : 0);
      useContentStore.getState().recordQuizAttempt("current", finalScore, questions.length);
      // Update difficulty profile
      const meta = useContentStore.getState().activeQuizMeta;
      if (meta?.subject) {
        useGamificationStore.getState().updateDifficultyProfile(meta.subject, finalScore, questions.length);
      }
      return;
    }
    setCurrentQ((c) => c + 1);
    setSelected(null);
    setShowExplanation(false);
    setShowTheory(false);
    setHints([]);
  };

  const addHint = () => {
    if (hints.length < q.hints.length) {
      setHints((h) => [...h, q.hints[h.length]]);
    }
  };

  const restart = () => {
    setCurrentQ(0);
    setSelected(null);
    setShowExplanation(false);
    setShowTheory(false);
    setHints([]);
    setScore(0);
    setFinished(false);
    setDisplayPct(0);
  };

  if (finished) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className={styles.quizContainer} aria-live="assertive">
        <div className={styles.scoreCard}>
          <div className={styles.scoreEmoji}>
            {pct >= 80 ? "🎉" : pct >= 50 ? "💪" : "📚"}
          </div>
          <div className={styles.scoreValue}>{displayPct}%</div>
          <div className={styles.scoreLabel}>Quiz Complete!</div>
          <div className={styles.scoreStats}>
            <div className={styles.scoreStat}>
              <div className={styles.scoreStatValue} style={{ color: "var(--success)" }}>
                {score}
              </div>
              <div className={styles.scoreStatLabel}>Correct</div>
            </div>
            <div className={styles.scoreStat}>
              <div className={styles.scoreStatValue} style={{ color: "var(--error)" }}>
                {questions.length - score}
              </div>
              <div className={styles.scoreStatLabel}>Incorrect</div>
            </div>
            <div className={styles.scoreStat}>
              <div className={styles.scoreStatValue}>{questions.length}</div>
              <div className={styles.scoreStatLabel}>Total</div>
            </div>
          </div>
          <div className={styles.scoreActions}>
            <button
              className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
              onClick={restart}
            >
              Try Again
            </button>
            {onDone && (
              <button className={styles.actionBtn} onClick={onDone}>
                Back to Chat
              </button>
            )}
          </div>
          {/* Previous Attempts */}
          {attemptHistory.length > 1 && (
            <div className={styles.previousAttempts}>
              <div className={styles.previousAttemptsTitle}>Previous Attempts</div>
              <div className={styles.attemptList}>
                {attemptHistory.slice(-5).reverse().slice(1).map((attempt, i) => (
                  <div key={i} className={styles.attemptRow}>
                    <span className={styles.attemptDate}>
                      {new Date(attempt.completedAt).toLocaleDateString()}
                    </span>
                    <span
                      className={styles.attemptScore}
                      style={{
                        color: attempt.percentage >= 80 ? "var(--success)" :
                               attempt.percentage >= 50 ? "var(--warning)" : "var(--error)",
                      }}
                    >
                      {attempt.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const progressPct = ((currentQ + (selected !== null ? 1 : 0)) / questions.length) * 100;
  const isProgressComplete = progressPct >= 100;

  return (
    <div className={styles.quizContainer}>
      <Confetti active={showConfetti} />

      <div
        className={styles.progressBar}
        role="progressbar"
        aria-valuenow={Math.round(progressPct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Quiz progress: ${currentQ + (selected !== null ? 1 : 0)} of ${questions.length} questions completed`}
      >
        <div
          className={`${styles.progressFill} ${isProgressComplete ? styles.progressComplete : ""}`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className={styles.questionNum}>
        Question {currentQ + 1} of {questions.length}
      </div>
      <div className={styles.question}>{q.question}</div>

      <div className={styles.options} role="radiogroup" aria-label="Answer options">
        {q.options.map((opt, i) => {
          let cls = styles.option;
          if (selected !== null) {
            if (i === q.correct) cls += ` ${styles.optionCorrect}`;
            else if (i === selected) cls += ` ${styles.optionIncorrect}`;
            else cls += ` ${styles.disabled}`;
          }
          return (
            <button
              key={i}
              className={cls}
              onClick={() => handleSelect(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const next = e.currentTarget.nextElementSibling as HTMLElement;
                  next?.focus();
                }
                if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const prev = e.currentTarget.previousElementSibling as HTMLElement;
                  prev?.focus();
                }
              }}
              role="radio"
              aria-checked={selected === i}
              aria-disabled={selected !== null}
            >
              <span className={styles.optionLetter}>{letters[i]}</span>
              {opt}
            </button>
          );
        })}
      </div>

      <div className={styles.actions}>
        {selected === null && (
          <button
            className={styles.actionBtn}
            onClick={addHint}
            disabled={hints.length >= q.hints.length}
          >
            💡 Hint {hints.length > 0 ? `(${hints.length}/${q.hints.length})` : ""}
          </button>
        )}
        {selected !== null && (
          <>
            <button
              className={styles.actionBtn}
              onClick={() => setShowTheory(!showTheory)}
            >
              📖 {showTheory ? "Hide" : "Show"} Theory
            </button>
            <button
              className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
              onClick={nextQuestion}
            >
              {currentQ >= questions.length - 1 ? "See Results" : "Next →"}
            </button>
          </>
        )}
      </div>

      <div aria-live="polite">
        {hints.map((h, i) => (
          <div key={i} className={styles.hint}>
            💡 Hint {i + 1}: {h}
          </div>
        ))}
      </div>

      {showExplanation && (
        <div className={styles.explanation} aria-live="polite">
          <div
            className={`${styles.explanationTitle} ${
              selected !== q.correct ? styles.explanationTitleWrong : ""
            }`}
          >
            {selected === q.correct ? "✓ Correct!" : "✗ Not quite"}
          </div>
          {q.explanation}
          {showTheory && (
            <div className={styles.theory}>
              <div className={styles.theoryTitle}>📖 Deep Dive</div>
              {q.theory}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

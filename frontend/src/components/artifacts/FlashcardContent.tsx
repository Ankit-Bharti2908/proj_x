"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useGamificationStore, XP_REWARDS } from "@/stores/gamificationStore";
import styles from "./FlashcardContent.module.css";

interface Flashcard {
  id: number;
  front: string;
  back: string;
  mastered: boolean;
}

interface FlashcardContentProps {
  onDone?: () => void;
}

const MOCK_FLASHCARDS: Flashcard[] = [
  { id: 1, front: "What is the speed of light?", back: "299,792,458 meters per second (approximately 3 × 10⁸ m/s)", mastered: false },
  { id: 2, front: "What is Newton's Second Law?", back: "F = ma (Force equals mass times acceleration)", mastered: false },
  { id: 3, front: "What is the chemical formula for water?", back: "H₂O (two hydrogen atoms and one oxygen atom)", mastered: false },
  { id: 4, front: "What is the Pythagorean theorem?", back: "a² + b² = c² (in a right triangle, the square of the hypotenuse equals the sum of squares of the other two sides)", mastered: false },
  { id: 5, front: "What is mitochondria's role?", back: "The powerhouse of the cell — produces ATP through cellular respiration", mastered: false },
];

export default function FlashcardContent({ onDone }: FlashcardContentProps) {
  const [cards, setCards] = useState<Flashcard[]>(() =>
    MOCK_FLASHCARDS.map((c) => ({ ...c }))
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);

  const masteredCount = cards.filter((c) => c.mastered).length;
  const totalCount = cards.length;

  // Score counter animation (C6)
  const targetPct = useRef(0);
  useEffect(() => {
    if (!finished) return;
    const finalMastered = cards.filter((c) => c.mastered).length;
    targetPct.current = Math.round((finalMastered / totalCount) * 100);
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
  }, [finished, cards, totalCount]);

  const handleFlip = useCallback(() => {
    if (!flipped) {
      setFlipped(true);
      setAnswered(true);
    }
  }, [flipped]);

  const handleResponse = useCallback(
    (knew: boolean) => {
      setCards((prev) => {
        const next = [...prev];
        next[currentIdx] = { ...next[currentIdx], mastered: knew };
        return next;
      });

      if (knew) {
        useGamificationStore.getState().awardXP(XP_REWARDS.flashcard_mastered, "flashcard_mastered");
      }

      if (currentIdx >= totalCount - 1) {
        // Small delay so the user sees the state update before transition
        setTimeout(() => {
          setFinished(true);
          useGamificationStore.getState().awardXP(XP_REWARDS.flashcard_session, "flashcard_session");
          useGamificationStore.getState().incrementDailyGoal("flashcards");
          useGamificationStore.getState().checkAndUpdateStreak();
        }, 300);
        return;
      }

      setFlipped(false);
      setAnswered(false);
      // Brief delay to let the card flip back before changing content
      setTimeout(() => {
        setCurrentIdx((i) => i + 1);
      }, 150);
    },
    [currentIdx, totalCount]
  );

  const restart = useCallback(() => {
    setCards(MOCK_FLASHCARDS.map((c) => ({ ...c, mastered: false })));
    setCurrentIdx(0);
    setFlipped(false);
    setAnswered(false);
    setFinished(false);
    setDisplayPct(0);
  }, []);

  // --- Session complete screen ---
  if (finished) {
    const finalMastered = cards.filter((c) => c.mastered).length;
    const pct = Math.round((finalMastered / totalCount) * 100);
    const circumference = 2 * Math.PI * 52; // r=52
    const offset = circumference - (pct / 100) * circumference;

    return (
      <div className={styles.flashcardContainer}>
        <div className={styles.scoreCard}>
          <div className={styles.scoreEmoji}>
            {pct >= 80 ? "🎉" : pct >= 50 ? "💪" : "📚"}
          </div>

          <div className={styles.masteryRing}>
            <svg className={styles.masteryRingSvg} viewBox="0 0 120 120">
              <defs>
                <linearGradient id="masteryGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent)" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
              </defs>
              <circle
                className={styles.masteryRingBg}
                cx="60"
                cy="60"
                r="52"
              />
              <circle
                className={styles.masteryRingFill}
                cx="60"
                cy="60"
                r="52"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <div className={styles.masteryRingText}>
              <div className={styles.masteryRingPercent}>{displayPct}%</div>
              <div className={styles.masteryRingLabel}>Mastered</div>
            </div>
          </div>

          <div className={styles.scoreLabel}>Study Session Complete!</div>

          <div className={styles.scoreStats}>
            <div className={styles.scoreStat}>
              <div className={styles.scoreStatValue} style={{ color: "var(--success)" }}>
                {finalMastered}
              </div>
              <div className={styles.scoreStatLabel}>Mastered</div>
            </div>
            <div className={styles.scoreStat}>
              <div className={styles.scoreStatValue} style={{ color: "var(--warning)" }}>
                {totalCount - finalMastered}
              </div>
              <div className={styles.scoreStatLabel}>Still Learning</div>
            </div>
            <div className={styles.scoreStat}>
              <div className={styles.scoreStatValue}>{totalCount}</div>
              <div className={styles.scoreStatLabel}>Total</div>
            </div>
          </div>

          <div className={styles.scoreActions}>
            <button
              className={`${styles.actionBtn} ${styles.actionBtnAccent}`}
              onClick={restart}
            >
              Study Again
            </button>
            {onDone && (
              <button className={styles.actionBtn} onClick={onDone}>
                Back
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- Active study session ---
  const card = cards[currentIdx];
  const progressPct = ((currentIdx + (answered ? 1 : 0)) / totalCount) * 100;

  return (
    <div className={styles.flashcardContainer}>
      {/* Progress bar */}
      <div
        className={styles.progressBar}
        role="progressbar"
        aria-valuenow={Math.round(progressPct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Flashcard progress: ${currentIdx + (answered ? 1 : 0)} of ${totalCount} cards reviewed`}
      >
        <div
          className={styles.progressFill}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Mastery stats */}
      <div className={styles.masteryBar} aria-live="polite">
        <div className={styles.masteryStat}>
          <span className={`${styles.masteryDot} ${styles.masteryDotSuccess}`} />
          {masteredCount} mastered
        </div>
        <div className={styles.masteryStat}>
          <span className={`${styles.masteryDot} ${styles.masteryDotWarning}`} />
          {cards.filter((c) => !c.mastered).length - (totalCount - currentIdx)} reviewing
        </div>
        <div className={styles.masteryStat}>
          <span className={`${styles.masteryDot} ${styles.masteryDotMuted}`} />
          {totalCount - currentIdx} remaining
        </div>
      </div>

      {/* Card counter */}
      <div className={styles.cardNum}>
        Card {currentIdx + 1} of {totalCount}
      </div>

      {/* 3D flip card */}
      <div className={styles.cardScene}>
        <div className={`${styles.card} ${flipped ? styles.cardFlipped : ""}`}>
          <div className={`${styles.cardFace} ${styles.cardFront}`} aria-label="Flashcard question">
            <div className={styles.cardFrontLabel}>Question</div>
            <div className={styles.cardFrontText}>{card.front}</div>
          </div>
          <div className={`${styles.cardFace} ${styles.cardBack}`} aria-label="Flashcard answer">
            <div className={styles.cardBackLabel}>Answer</div>
            <div className={styles.cardBackText}>{card.back}</div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className={styles.actions}>
        {!answered ? (
          <button
            className={`${styles.actionBtn} ${styles.actionBtnAccent}`}
            onClick={handleFlip}
          >
            Show Answer
          </button>
        ) : (
          <>
            <button
              className={`${styles.actionBtn} ${styles.actionBtnSuccess}`}
              onClick={() => handleResponse(true)}
            >
              I knew it
            </button>
            <button
              className={`${styles.actionBtn} ${styles.actionBtnWarning}`}
              onClick={() => handleResponse(false)}
            >
              Still learning
            </button>
          </>
        )}
      </div>
    </div>
  );
}

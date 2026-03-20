"use client";

import { useEffect } from "react";
import { useGamificationStore } from "@/stores/gamificationStore";
import Confetti from "./Confetti";
import styles from "./StreakCelebration.module.css";

function getMilestoneText(days: number): string {
  if (days >= 100) return "Incredible dedication!";
  if (days >= 50) return "Half a century of learning!";
  if (days >= 30) return "A whole month! Unstoppable!";
  if (days >= 14) return "Two weeks strong!";
  if (days >= 7) return "One week down!";
  return "Keep it going!";
}

export default function StreakCelebration() {
  const { streak, showStreakAnimation, dismissStreakAnimation } = useGamificationStore();

  useEffect(() => {
    if (showStreakAnimation) {
      const timer = setTimeout(dismissStreakAnimation, 2500);
      return () => clearTimeout(timer);
    }
  }, [showStreakAnimation, dismissStreakAnimation]);

  if (!showStreakAnimation) return null;

  return (
    <div
      className={styles.overlay}
      onClick={dismissStreakAnimation}
      data-decorative-animation
    >
      <Confetti active />
      <div className={styles.content}>
        <div className={styles.emoji}>🔥</div>
        <div className={styles.days}>{streak.current} Day Streak!</div>
        <div className={styles.subtitle}>{getMilestoneText(streak.current)}</div>
      </div>
    </div>
  );
}

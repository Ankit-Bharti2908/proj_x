"use client";

import { useEffect } from "react";
import { useGamificationStore } from "@/stores/gamificationStore";
import Confetti from "./Confetti";
import styles from "./LevelUpModal.module.css";

export default function LevelUpModal() {
  const { xp, showLevelUp, dismissLevelUp } = useGamificationStore();

  useEffect(() => {
    if (showLevelUp) {
      const timer = setTimeout(dismissLevelUp, 3500);
      return () => clearTimeout(timer);
    }
  }, [showLevelUp, dismissLevelUp]);

  if (!showLevelUp) return null;

  return (
    <div
      className={styles.overlay}
      onClick={dismissLevelUp}
      data-decorative-animation
    >
      <Confetti active />
      <div className={styles.content}>
        <div className={styles.badge}>
          <span className={styles.star}>⭐</span>
        </div>
        <div className={styles.levelText}>Level {xp.level}!</div>
        <div className={styles.subtitle}>Keep learning to reach the next level</div>
      </div>
    </div>
  );
}

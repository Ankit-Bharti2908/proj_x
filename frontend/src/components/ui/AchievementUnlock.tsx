"use client";

import { useEffect } from "react";
import { useGamificationStore } from "@/stores/gamificationStore";
import styles from "./AchievementUnlock.module.css";

export default function AchievementUnlock() {
  const { showAchievementUnlock, dismissAchievementUnlock } = useGamificationStore();

  useEffect(() => {
    if (showAchievementUnlock) {
      const timer = setTimeout(dismissAchievementUnlock, 4000);
      return () => clearTimeout(timer);
    }
  }, [showAchievementUnlock, dismissAchievementUnlock]);

  if (!showAchievementUnlock) return null;

  return (
    <div className={styles.card} onClick={dismissAchievementUnlock}>
      <div className={styles.header}>Achievement Unlocked!</div>
      <div className={styles.body}>
        <div className={styles.icon}>{showAchievementUnlock.icon}</div>
        <div className={styles.info}>
          <div className={styles.title}>{showAchievementUnlock.title}</div>
          <div className={styles.desc}>{showAchievementUnlock.description}</div>
        </div>
      </div>
    </div>
  );
}

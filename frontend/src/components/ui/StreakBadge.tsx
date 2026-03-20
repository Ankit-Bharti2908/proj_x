"use client";

import { useGamificationStore } from "@/stores/gamificationStore";
import styles from "./StreakBadge.module.css";

export default function StreakBadge() {
  const { streak } = useGamificationStore();

  const badgeClass = [
    styles.badge,
    streak.streakAtRisk && !streak.todayActive ? styles.atRisk : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={badgeClass} title={`Current: ${streak.current} days\nLongest: ${streak.longest} days`}>
      <span className={styles.fire}>🔥</span>
      <span className={styles.count}>{streak.current}</span>
    </div>
  );
}

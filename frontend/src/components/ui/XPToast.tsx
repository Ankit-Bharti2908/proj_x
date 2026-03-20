"use client";

import { useGamificationStore } from "@/stores/gamificationStore";
import styles from "./XPToast.module.css";

export default function XPToast() {
  const showXPGain = useGamificationStore((s) => s.showXPGain);

  if (!showXPGain) return null;

  return (
    <div className={styles.xpToast} key={Date.now()}>
      +{showXPGain.amount} XP
    </div>
  );
}

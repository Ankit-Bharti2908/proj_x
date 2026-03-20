"use client";

import { useAppStore } from "@/stores/appStore";
import { useGamificationStore } from "@/stores/gamificationStore";
import { SUBJECTS } from "@/lib/constants";
import { ACHIEVEMENTS } from "@/lib/achievements";
import styles from "./ProgressDashboard.module.css";

export default function ProgressDashboard() {
  const { navigate } = useAppStore();
  const {
    streak,
    xp,
    stats,
    dailyGoalHistory,
    dailyGoal,
    difficultyProfile,
    unlockedAchievements,
  } = useGamificationStore();

  // Weekly chart: last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    const entry = dailyGoalHistory.find((h) => h.date === dateStr);
    return {
      day: d.toLocaleDateString("en", { weekday: "short" }),
      completed: entry?.completed || 0,
      target: dailyGoal.target,
    };
  });
  const maxVal = Math.max(
    dailyGoal.target,
    ...last7.map((d) => d.completed),
    1
  );

  return (
    <div className={styles.dashboard}>
      {/* Header with back button */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate("home")}>
          &larr; Back
        </button>
        <div className={styles.headerTitle}>Your Progress</div>
      </div>

      <div className={styles.content}>
        {/* Stats Row — 4 cards */}
        <div className={styles.statsRow}>
          {/* Card: Streak */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🔥</div>
            <div className={styles.statValue}>{streak.current}</div>
            <div className={styles.statLabel}>Day Streak</div>
            <div className={styles.statSub}>Longest: {streak.longest}</div>
          </div>
          {/* Card: XP */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>⚡</div>
            <div className={styles.statValue}>Lv {xp.level}</div>
            <div className={styles.statLabel}>Level &amp; XP</div>
            <div className={styles.statSub}>{xp.totalXP} XP total</div>
          </div>
          {/* Card: Quizzes */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>🧠</div>
            <div className={styles.statValue}>{stats.quizzesCompleted}</div>
            <div className={styles.statLabel}>Quizzes Done</div>
            <div className={styles.statSub}>{stats.perfectScores} perfect</div>
          </div>
          {/* Card: Notes */}
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📝</div>
            <div className={styles.statValue}>{stats.notesRead}</div>
            <div className={styles.statLabel}>Notes Read</div>
            <div className={styles.statSub}>Keep reading!</div>
          </div>
        </div>

        {/* Weekly Activity Chart */}
        <div className={styles.chartCard}>
          <div className={styles.sectionTitle}>Weekly Activity</div>
          <div className={styles.chartBars}>
            {last7.map((day, i) => (
              <div key={i} className={styles.chartBarWrapper}>
                <div className={styles.chartBarValue}>{day.completed}</div>
                <div
                  className={`${styles.chartBar} ${day.completed > 0 ? styles.chartBarFilled : ""} ${day.completed >= day.target ? styles.chartBarComplete : ""}`}
                  style={{
                    height: `${(day.completed / maxVal) * 100}%`,
                  }}
                />
                <div className={styles.chartBarLabel}>{day.day}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Subject Mastery */}
        <div className={styles.sectionTitle}>Subject Mastery</div>
        <div className={styles.masteryGrid}>
          {Object.entries(SUBJECTS).map(([key, subj]) => {
            const scores = difficultyProfile.subjectScores[key] || {
              totalCorrect: 0,
              totalAttempted: 0,
            };
            const pct =
              scores.totalAttempted > 0
                ? Math.round(
                    (scores.totalCorrect / scores.totalAttempted) * 100
                  )
                : 0;
            const circumference = 2 * Math.PI * 32;
            const offset = circumference - (pct / 100) * circumference;
            return (
              <div key={key} className={styles.masteryCard}>
                <div className={styles.masteryRing}>
                  <svg className={styles.masteryRingSvg} viewBox="0 0 80 80">
                    <defs>
                      <linearGradient
                        id={`mg-${key}`}
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                      >
                        <stop offset="0%" stopColor={subj.color} />
                        <stop
                          offset="100%"
                          stopColor={subj.color}
                          stopOpacity={0.5}
                        />
                      </linearGradient>
                    </defs>
                    <circle
                      className={styles.masteryRingBg}
                      cx="40"
                      cy="40"
                      r="32"
                    />
                    <circle
                      className={styles.masteryRingFill}
                      cx="40"
                      cy="40"
                      r="32"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      style={{ stroke: `url(#mg-${key})` }}
                    />
                  </svg>
                  <div className={styles.masteryRingText}>
                    <div className={styles.masteryRingPercent}>{pct}%</div>
                  </div>
                </div>
                <div className={styles.masteryCardInfo}>
                  <div
                    className={styles.masteryCardLabel}
                    style={{ color: subj.color }}
                  >
                    {subj.icon} {subj.label}
                  </div>
                  <div className={styles.masteryCardStat}>
                    {scores.totalCorrect}/{scores.totalAttempted} correct
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Achievements */}
        <div className={styles.sectionTitle}>Achievements</div>
        <div className={styles.achievementGrid}>
          {ACHIEVEMENTS.map((a) => {
            const unlocked = unlockedAchievements.find((u) => u.id === a.id);
            return (
              <div
                key={a.id}
                className={`${styles.achievementItem} ${!unlocked ? styles.achievementItemLocked : ""}`}
              >
                <div className={styles.achievementIcon}>{a.icon}</div>
                <div className={styles.achievementTitle}>{a.title}</div>
                <div className={styles.achievementDesc}>{a.description}</div>
                {unlocked && (
                  <div className={styles.achievementDate}>
                    {new Date(unlocked.unlockedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

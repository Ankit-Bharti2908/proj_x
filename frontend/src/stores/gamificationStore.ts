import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Achievement, ACHIEVEMENTS } from "@/lib/achievements";

/* ─── XP rewards table ─── */
export const XP_REWARDS: Record<string, number> = {
  quiz_correct: 10,
  quiz_complete: 25,
  quiz_perfect: 50,
  notes_quiz_correct: 8,
  flashcard_mastered: 12,
  flashcard_session: 20,
  chat_message: 2,
  streak_maintained: 15,
  daily_goal_complete: 30,
};

/* ─── Level calculation ─── */
function calculateLevel(totalXP: number) {
  let level = 1;
  let xpAccum = 0;
  while (xpAccum + level * 100 <= totalXP) {
    xpAccum += level * 100;
    level++;
  }
  return { level, xpToNextLevel: level * 100, currentLevelXP: totalXP - xpAccum };
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

/* ─── Interfaces ─── */
interface StreakData {
  current: number;
  longest: number;
  lastActiveDate: string | null;
  todayActive: boolean;
  streakAtRisk: boolean;
}

interface XPData {
  totalXP: number;
  level: number;
  xpToNextLevel: number;
  currentLevelXP: number;
}

interface DailyGoal {
  date: string;
  target: number;
  completed: number;
  activities: { type: string; timestamp: number }[];
}

interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

interface DifficultyProfile {
  subjectScores: Record<string, { totalCorrect: number; totalAttempted: number }>;
  recommended: "beginner" | "intermediate" | "advanced";
}

interface GamificationState {
  streak: StreakData;
  xp: XPData;
  dailyGoal: DailyGoal;
  unlockedAchievements: UnlockedAchievement[];
  hasCompletedOnboarding: boolean;
  difficultyProfile: DifficultyProfile;

  // UI animation flags
  showStreakAnimation: boolean;
  showXPGain: { amount: number; source: string } | null;
  showLevelUp: boolean;
  showAchievementUnlock: Achievement | null;

  // Stats for achievement tracking
  stats: {
    quizzesCompleted: number;
    perfectScores: number;
    notesRead: number;
    decksFullyMastered: number;
    modesUsed: string[];
    subjectsStudied: string[];
  };

  // Daily goal history for weekly chart
  dailyGoalHistory: { date: string; completed: number; target: number }[];

  // Actions
  checkAndUpdateStreak: () => void;
  awardXP: (amount: number, source: string) => void;
  incrementDailyGoal: (activityType: string) => void;
  checkAchievements: () => void;
  recordQuizComplete: (score: number, total: number) => void;
  recordNoteRead: () => void;
  recordDeckMastered: () => void;
  recordModeUsed: (mode: string) => void;
  recordSubjectStudied: (subject: string) => void;
  completeOnboarding: () => void;
  updateDifficultyProfile: (subject: string, correct: number, total: number) => void;
  getRecommendedDifficulty: (subject?: string) => "beginner" | "intermediate" | "advanced";

  // UI dismissals
  dismissStreakAnimation: () => void;
  dismissXPGain: () => void;
  dismissLevelUp: () => void;
  dismissAchievementUnlock: () => void;
}

const DAILY_GOAL_TARGET = 3;

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      streak: {
        current: 0,
        longest: 0,
        lastActiveDate: null,
        todayActive: false,
        streakAtRisk: true,
      },
      xp: { totalXP: 0, level: 1, xpToNextLevel: 100, currentLevelXP: 0 },
      dailyGoal: { date: todayStr(), target: DAILY_GOAL_TARGET, completed: 0, activities: [] },
      unlockedAchievements: [],
      hasCompletedOnboarding: false,
      difficultyProfile: {
        subjectScores: {},
        recommended: "intermediate",
      },
      dailyGoalHistory: [],
      showStreakAnimation: false,
      showXPGain: null,
      showLevelUp: false,
      showAchievementUnlock: null,
      stats: {
        quizzesCompleted: 0,
        perfectScores: 0,
        notesRead: 0,
        decksFullyMastered: 0,
        modesUsed: [],
        subjectsStudied: [],
      },

      checkAndUpdateStreak: () => {
        const { streak } = get();
        const today = todayStr();
        if (streak.todayActive && streak.lastActiveDate === today) return;

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().slice(0, 10);

        let newCurrent = streak.current;
        let showAnimation = false;

        if (streak.lastActiveDate === yesterdayStr) {
          newCurrent += 1;
          showAnimation = true;
        } else if (streak.lastActiveDate !== today) {
          newCurrent = 1;
          showAnimation = newCurrent === 1 && streak.current === 0;
        }

        const newLongest = Math.max(streak.longest, newCurrent);

        set({
          streak: {
            current: newCurrent,
            longest: newLongest,
            lastActiveDate: today,
            todayActive: true,
            streakAtRisk: false,
          },
          showStreakAnimation: showAnimation && newCurrent > 1,
        });

        // Award XP for maintaining streak
        if (showAnimation && newCurrent > 1) {
          get().awardXP(XP_REWARDS.streak_maintained, "streak_maintained");
        }
      },

      awardXP: (amount, source) => {
        const { xp } = get();
        const newTotalXP = xp.totalXP + amount;
        const newLevel = calculateLevel(newTotalXP);
        const leveledUp = newLevel.level > xp.level;

        set({
          xp: {
            totalXP: newTotalXP,
            level: newLevel.level,
            xpToNextLevel: newLevel.xpToNextLevel,
            currentLevelXP: newLevel.currentLevelXP,
          },
          showXPGain: { amount, source },
          showLevelUp: leveledUp,
        });

        // Auto-dismiss XP toast
        setTimeout(() => set({ showXPGain: null }), 1800);
        if (leveledUp) {
          setTimeout(() => set({ showLevelUp: false }), 3500);
        }

        // Check XP-based achievements
        get().checkAchievements();
      },

      incrementDailyGoal: (activityType) => {
        const { dailyGoal } = get();
        const today = todayStr();

        // Reset if it's a new day
        const isNewDay = dailyGoal.date !== today;
        const currentCompleted = isNewDay ? 0 : dailyGoal.completed;
        const currentActivities = isNewDay ? [] : dailyGoal.activities;

        const newCompleted = currentCompleted + 1;
        // Update daily goal
        set((s) => {
          const history = [...s.dailyGoalHistory];
          const todayEntry = history.find((h) => h.date === today);
          if (todayEntry) {
            todayEntry.completed = newCompleted;
          } else {
            history.push({ date: today, completed: newCompleted, target: DAILY_GOAL_TARGET });
          }
          return {
            dailyGoal: {
              date: today,
              target: DAILY_GOAL_TARGET,
              completed: newCompleted,
              activities: [...currentActivities, { type: activityType, timestamp: Date.now() }],
            },
            dailyGoalHistory: history.slice(-30),
          };
        });

        // Award XP for completing daily goal
        if (newCompleted === DAILY_GOAL_TARGET && currentCompleted < DAILY_GOAL_TARGET) {
          get().awardXP(XP_REWARDS.daily_goal_complete, "daily_goal_complete");
        }
      },

      checkAchievements: () => {
        const state = get();
        const unlocked = state.unlockedAchievements.map((a) => a.id);
        const now = new Date().toISOString();

        for (const achievement of ACHIEVEMENTS) {
          if (unlocked.includes(achievement.id)) continue;

          let earned = false;
          switch (achievement.id) {
            case "streak_3": earned = state.streak.current >= 3; break;
            case "streak_7": earned = state.streak.current >= 7; break;
            case "streak_30": earned = state.streak.current >= 30; break;
            case "quiz_first": earned = state.stats.quizzesCompleted >= 1; break;
            case "quiz_perfect": earned = state.stats.perfectScores >= 1; break;
            case "quiz_10": earned = state.stats.quizzesCompleted >= 10; break;
            case "notes_5": earned = state.stats.notesRead >= 5; break;
            case "flash_deck": earned = state.stats.decksFullyMastered >= 1; break;
            case "xp_500": earned = state.xp.totalXP >= 500; break;
            case "xp_2000": earned = state.xp.totalXP >= 2000; break;
            case "all_modes": earned = state.stats.modesUsed.length >= 7; break;
            case "all_subjects": earned = state.stats.subjectsStudied.length >= 4; break;
          }

          if (earned) {
            set((s) => ({
              unlockedAchievements: [...s.unlockedAchievements, { id: achievement.id, unlockedAt: now }],
              showAchievementUnlock: achievement,
            }));
            setTimeout(() => set({ showAchievementUnlock: null }), 4000);
            break; // Only show one at a time
          }
        }
      },

      recordQuizComplete: (score, total) => {
        const isPerfect = score === total;
        set((s) => ({
          stats: {
            ...s.stats,
            quizzesCompleted: s.stats.quizzesCompleted + 1,
            perfectScores: s.stats.perfectScores + (isPerfect ? 1 : 0),
          },
        }));
        get().incrementDailyGoal("quiz");
        get().checkAndUpdateStreak();
        get().checkAchievements();
      },

      recordNoteRead: () => {
        set((s) => ({ stats: { ...s.stats, notesRead: s.stats.notesRead + 1 } }));
        get().incrementDailyGoal("notes");
        get().checkAndUpdateStreak();
        get().checkAchievements();
      },

      recordDeckMastered: () => {
        set((s) => ({ stats: { ...s.stats, decksFullyMastered: s.stats.decksFullyMastered + 1 } }));
        get().checkAchievements();
      },

      recordModeUsed: (mode) => {
        set((s) => ({
          stats: {
            ...s.stats,
            modesUsed: s.stats.modesUsed.includes(mode) ? s.stats.modesUsed : [...s.stats.modesUsed, mode],
          },
        }));
        get().checkAchievements();
      },

      recordSubjectStudied: (subject) => {
        set((s) => ({
          stats: {
            ...s.stats,
            subjectsStudied: s.stats.subjectsStudied.includes(subject)
              ? s.stats.subjectsStudied
              : [...s.stats.subjectsStudied, subject],
          },
        }));
        get().checkAchievements();
      },

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      updateDifficultyProfile: (subject, correct, total) => {
        set((s) => {
          const scores = { ...s.difficultyProfile.subjectScores };
          const existing = scores[subject] || { totalCorrect: 0, totalAttempted: 0 };
          scores[subject] = {
            totalCorrect: existing.totalCorrect + correct,
            totalAttempted: existing.totalAttempted + total,
          };
          let totalC = 0, totalA = 0;
          for (const v of Object.values(scores)) { totalC += v.totalCorrect; totalA += v.totalAttempted; }
          const ratio = totalA > 0 ? totalC / totalA : 0.5;
          const recommended = ratio >= 0.8 ? "advanced" as const : ratio >= 0.5 ? "intermediate" as const : "beginner" as const;
          return { difficultyProfile: { subjectScores: scores, recommended } };
        });
      },

      getRecommendedDifficulty: (subject) => {
        const { difficultyProfile } = get();
        if (subject && difficultyProfile.subjectScores[subject]) {
          const s = difficultyProfile.subjectScores[subject];
          if (s.totalAttempted < 5) return "intermediate";
          const ratio = s.totalCorrect / s.totalAttempted;
          if (ratio >= 0.8) return "advanced";
          if (ratio >= 0.5) return "intermediate";
          return "beginner";
        }
        return difficultyProfile.recommended;
      },

      dismissStreakAnimation: () => set({ showStreakAnimation: false }),
      dismissXPGain: () => set({ showXPGain: null }),
      dismissLevelUp: () => set({ showLevelUp: false }),
      dismissAchievementUnlock: () => set({ showAchievementUnlock: null }),
    }),
    {
      name: "neolearn-gamification",
      partialize: (state) => ({
        streak: state.streak,
        xp: state.xp,
        dailyGoal: state.dailyGoal,
        unlockedAchievements: state.unlockedAchievements,
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        difficultyProfile: state.difficultyProfile,
        stats: state.stats,
        dailyGoalHistory: state.dailyGoalHistory,
      }),
    }
  )
);

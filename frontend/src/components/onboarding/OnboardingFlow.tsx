"use client";
import { useState } from "react";
import { useGamificationStore } from "@/stores/gamificationStore";
import { SUBJECTS, MODES } from "@/lib/constants";
import styles from "./OnboardingFlow.module.css";

export default function OnboardingFlow() {
  const [step, setStep] = useState(0);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const completeOnboarding = useGamificationStore((s) => s.completeOnboarding);

  const toggleSubject = (key: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]
    );
  };

  const handleComplete = () => {
    // Record selected subjects
    const { recordSubjectStudied } = useGamificationStore.getState();
    selectedSubjects.forEach((s) => recordSubjectStudied(s));
    completeOnboarding();
  };

  return (
    <div className={styles.onboarding}>
      <div className={styles.container}>
        {/* Progress dots */}
        <div className={styles.dots}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`${styles.dot} ${step === i ? styles.dotActive : ""} ${step > i ? styles.dotDone : ""}`}
            />
          ))}
        </div>

        {/* Step content */}
        <div key={step} className={styles.stepContent}>
          {step === 0 && (
            <>
              <div className={styles.logo}>N</div>
              <div className={styles.stepTitle}>Welcome to NeoLearn AI</div>
              <div className={styles.stepDesc}>
                Your AI-powered study companion. Ask questions, take quizzes,
                generate notes, and master any subject.
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className={styles.stepTitle}>What do you study?</div>
              <div className={styles.stepDesc}>
                Pick your favorite subjects. We'll personalize your experience.
              </div>
              <div className={styles.cardGrid}>
                {Object.entries(SUBJECTS).map(([key, subj]) => (
                  <div
                    key={key}
                    className={`${styles.card} ${selectedSubjects.includes(key) ? styles.cardSelected : ""}`}
                    onClick={() => toggleSubject(key)}
                    style={
                      selectedSubjects.includes(key)
                        ? { borderColor: subj.color, background: subj.bg }
                        : undefined
                    }
                  >
                    <div className={styles.cardIcon}>{subj.icon}</div>
                    <div className={styles.cardLabel}>{subj.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className={styles.stepTitle}>How can I help?</div>
              <div className={styles.stepDesc}>
                Here are the modes I support. You can switch between them
                anytime.
              </div>
              <div className={styles.modeList}>
                {MODES.map((mode) => (
                  <div key={mode.id} className={styles.modeItem}>
                    <span className={styles.modeIcon}>{mode.icon}</span>
                    <div>
                      <div className={styles.modeLabel}>{mode.label}</div>
                      <div className={styles.modeDesc}>{mode.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className={styles.stepTitle}>Stay on track</div>
              <div className={styles.stepDesc}>
                Complete 3 activities daily to maintain your streak and earn XP!
              </div>
              <div className={styles.goalPreview}>
                <div className={styles.goalItem}>
                  <span className={styles.goalIcon}>🔥</span>
                  <div>
                    <div className={styles.goalLabel}>Daily Streaks</div>
                    <div className={styles.goalDesc}>
                      Study every day to build your streak
                    </div>
                  </div>
                </div>
                <div className={styles.goalItem}>
                  <span className={styles.goalIcon}>⚡</span>
                  <div>
                    <div className={styles.goalLabel}>Earn XP</div>
                    <div className={styles.goalDesc}>
                      Every activity earns experience points
                    </div>
                  </div>
                </div>
                <div className={styles.goalItem}>
                  <span className={styles.goalIcon}>🏆</span>
                  <div>
                    <div className={styles.goalLabel}>Unlock Achievements</div>
                    <div className={styles.goalDesc}>
                      13 badges waiting to be earned
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Navigation */}
        <div className={styles.nav}>
          {step > 0 && (
            <button
              className={styles.navBtn}
              onClick={() => setStep((s) => s - 1)}
            >
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              className={`${styles.navBtn} ${styles.navBtnPrimary}`}
              onClick={() => setStep((s) => s + 1)}
            >
              Continue
            </button>
          ) : (
            <button
              className={`${styles.navBtn} ${styles.navBtnPrimary}`}
              onClick={handleComplete}
            >
              Get Started!
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

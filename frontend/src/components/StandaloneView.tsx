"use client";

import { useAppStore } from "@/stores/appStore";
import QuizContent from "./artifacts/QuizContent";
import NotesContent from "./artifacts/NotesContent";
import LessonContent from "./artifacts/LessonContent";
import FlashcardContent from "./artifacts/FlashcardContent";
import styles from "./StandaloneView.module.css";

const TITLES: Record<string, string> = {
  quiz: "🧠 Practice Quiz",
  notes: "📝 Study Notes",
  lesson: "📋 Lesson Plan",
  flashcards: "🃏 Flashcards",
};

export default function StandaloneView() {
  const { artifactType, navigate } = useAppStore();

  const handleBack = () => {
    navigate("home");
  };

  return (
    <div className={styles.standaloneView}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={handleBack}>
          ← Back
        </button>
        <div className={styles.headerTitle}>
          {artifactType ? TITLES[artifactType] : ""}
        </div>
      </div>
      <div className={styles.body}>
        {artifactType === "quiz" && <QuizContent />}
        {artifactType === "notes" && <NotesContent />}
        {artifactType === "lesson" && <LessonContent />}
        {artifactType === "flashcards" && (
          <FlashcardContent onDone={() => navigate("home")} />
        )}
      </div>
    </div>
  );
}

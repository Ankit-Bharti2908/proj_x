"use client";

import { useState, useCallback } from "react";
import { useAppStore } from "@/stores/appStore";
import ChatPanel from "./ChatPanel";
import QuizContent from "../artifacts/QuizContent";
import NotesContent from "../artifacts/NotesContent";
import LessonContent from "../artifacts/LessonContent";
import FlashcardContent from "../artifacts/FlashcardContent";
import styles from "./ChatPanel.module.css";

export default function ChatView() {
  const { artifactType, setArtifactType } = useAppStore();
  const [isClosing, setIsClosing] = useState(false);

  const artifactTitles: Record<string, string> = {
    quiz: "🧠 Practice Quiz",
    notes: "📝 Study Notes",
    lesson: "📋 Lesson Plan",
    flashcards: "🃏 Flashcards",
  };

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setArtifactType(null);
      setIsClosing(false);
    }, 250);
  }, [setArtifactType]);

  const panelClassName = [
    styles.artifactPanel,
    isClosing ? styles.artifactPanelClosing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.chatView}>
      <ChatPanel />

      {artifactType && (
        <div className={panelClassName}>
          <div className={styles.artifactHeader}>
            <div className={styles.artifactHeaderTitle}>
              {artifactTitles[artifactType]}
            </div>
            <div className={styles.artifactTabs}>
              {(["quiz", "notes", "lesson", "flashcards"] as const).map((t) => (
                <button
                  key={t}
                  className={`${styles.artifactTab} ${
                    artifactType === t ? styles.artifactTabActive : ""
                  }`}
                  onClick={() => setArtifactType(t)}
                >
                  {t === "quiz" ? "🧠" : t === "notes" ? "📝" : t === "lesson" ? "📋" : "🃏"}
                </button>
              ))}
            </div>
            <button
              className={styles.artifactClose}
              onClick={handleClose}
              aria-label="Close artifact panel"
            >
              ✕
            </button>
          </div>
          <div className={styles.artifactBody}>
            {artifactType === "quiz" && (
              <QuizContent onDone={handleClose} />
            )}
            {artifactType === "notes" && <NotesContent />}
            {artifactType === "lesson" && <LessonContent />}
            {artifactType === "flashcards" && (
              <FlashcardContent onDone={handleClose} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useContentStore } from "@/stores/contentStore";
import { SUBJECTS, LESSON_SECTION_ICONS } from "@/lib/constants";
import Skeleton from "../ui/Skeleton";
import styles from "./LessonContent.module.css";

export default function LessonContent() {
  const { activeLesson } = useContentStore();

  if (!activeLesson) {
    return (
      <div className={styles.lessonContainer}>
        <div style={{ marginBottom: 20 }}>
          <Skeleton width={80} height={22} borderRadius={100} />
          <div style={{ marginTop: 10 }}><Skeleton width="60%" height={24} /></div>
          <div style={{ marginTop: 10, display: "flex", gap: 16 }}>
            <Skeleton width={100} height={28} borderRadius={100} />
            <Skeleton width={100} height={28} borderRadius={100} />
          </div>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <Skeleton width="100%" height={120} borderRadius={12} />
          </div>
        ))}
      </div>
    );
  }

  const subj = SUBJECTS[activeLesson.subject as keyof typeof SUBJECTS];

  return (
    <div className={styles.lessonContainer}>
      <div className={styles.headerArea}>
        {subj && (
          <div
            className={styles.subjectTag}
            style={{ background: subj.bg, color: subj.color }}
          >
            {subj.icon} {subj.label}
          </div>
        )}
        <div className={styles.title}>{activeLesson.title}</div>
        <div className={styles.metaRow}>
          <span className={styles.metaTag}>🎓 {activeLesson.grade}</span>
          <span className={styles.metaTag}>⏱ {activeLesson.duration}</span>
          <span className={styles.metaTag}>📅 Drag to reorder</span>
        </div>
      </div>

      {activeLesson.sections.map((section) => (
        <div key={section.id} className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>
              <span className={styles.cardIcon}>
                {LESSON_SECTION_ICONS[section.type] || "📄"}
              </span>
              {section.title}
            </div>
            {section.duration && (
              <span className={styles.cardDuration}>{section.duration}</span>
            )}
          </div>
          <div className={styles.cardContent}>
            {section.items ? (
              <ul className={styles.cardItems}>
                {section.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            ) : (
              section.content
            )}
          </div>
          <div className={styles.cardActions}>
            <button className={styles.cardAction}>🔄 Regenerate</button>
            <button className={styles.cardAction}>✏️ Edit</button>
            <button className={styles.cardAction}>🤖 AI Suggest</button>
          </div>
        </div>
      ))}
    </div>
  );
}

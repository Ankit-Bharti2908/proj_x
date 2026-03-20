"use client";

import { useState } from "react";
import { useContentStore } from "@/stores/contentStore";
import { SUBJECTS } from "@/lib/constants";
import Skeleton from "../ui/Skeleton";
import styles from "./NotesContent.module.css";

export default function NotesContent() {
  const { activeNotes } = useContentStore();
  const [expandedBlocks, setExpandedBlocks] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [askInput, setAskInput] = useState("");
  const [aiResponses, setAiResponses] = useState<{ question: string; answer: string }[]>([]);

  if (!activeNotes) {
    return (
      <div className={styles.notesContainer}>
        <div style={{ marginBottom: 24 }}>
          <Skeleton width={80} height={22} borderRadius={100} />
          <div style={{ marginTop: 10 }}><Skeleton width="70%" height={26} /></div>
          <div style={{ marginTop: 8, display: "flex", gap: 12 }}>
            <Skeleton width={90} height={14} />
            <Skeleton width={90} height={14} />
          </div>
        </div>
        <Skeleton width="40%" height={18} />
        <div style={{ marginTop: 12 }}><Skeleton width="100%" height={60} /></div>
        <div style={{ marginTop: 16 }}><Skeleton width="100%" height={48} borderRadius={8} /></div>
        <div style={{ marginTop: 20 }}><Skeleton width="40%" height={18} /></div>
        <div style={{ marginTop: 12 }}><Skeleton width="100%" height={60} /></div>
      </div>
    );
  }

  const subj = SUBJECTS[activeNotes.subject as keyof typeof SUBJECTS];

  const toggleExpand = (id: number) => {
    setExpandedBlocks((p) => ({ ...p, [id]: !p[id] }));
  };

  const answerQuiz = (blockId: number, idx: number) => {
    if (quizAnswers[blockId] !== undefined) return;
    setQuizAnswers((p) => ({ ...p, [blockId]: idx }));
  };

  const askQuestion = () => {
    if (!askInput.trim()) return;
    setAiResponses((prev) => [
      ...prev,
      {
        question: askInput,
        answer:
          "Great question! The internal energy (\u0394U) represents the total kinetic and potential energy of all molecules in the system. When heat Q is added, it can either increase the internal energy or be used to do work W on the surroundings. This is fundamentally why perpetual motion machines are impossible!",
      },
    ]);
    setAskInput("");
  };

  return (
    <div className={styles.notesContainer}>
      <div className={styles.headerArea}>
        {subj && (
          <div
            className={styles.subjectTag}
            style={{ background: subj.bg, color: subj.color }}
          >
            {subj.icon} {subj.label}
          </div>
        )}
        <div className={styles.title}>{activeNotes.title}</div>
        <div className={styles.meta}>
          <span>📄 3 sections</span>
          <span>⏱ 5 min read</span>
          <span>Updated today</span>
        </div>
      </div>

      {activeNotes.blocks.map((block) => {
        if (block.type === "heading") {
          return (
            <div key={block.id} className={styles.blockHeading}>
              {block.content}
            </div>
          );
        }

        if (block.type === "text") {
          return (
            <p key={block.id} className={`${styles.block} ${styles.blockText}`}>
              {block.content}
            </p>
          );
        }

        if (block.type === "callout") {
          return (
            <div key={block.id} className={`${styles.block} ${styles.blockCallout}`}>
              {block.content}
            </div>
          );
        }

        if (block.type === "expand") {
          return (
            <div
              key={block.id}
              className={`${styles.block} ${styles.blockExpand}`}
              onClick={() => toggleExpand(block.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleExpand(block.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={!!expandedBlocks[block.id]}
            >
              <div className={styles.expandHeader}>
                <span>{expandedBlocks[block.id] ? "▾" : "▸"}</span>
                {block.content}
              </div>
              {expandedBlocks[block.id] && (
                <div className={styles.expandContent}>{block.expanded}</div>
              )}
            </div>
          );
        }

        if (block.type === "quiz") {
          return (
            <div key={block.id} className={styles.miniQuiz}>
              <div className={styles.miniQuizLabel}>⚡ Quick Check</div>
              <div className={styles.miniQuizQ}>{block.content}</div>
              <div className={styles.miniQuizOpts}>
                {block.options?.map((opt, i) => {
                  let cls = styles.miniQuizOpt;
                  if (quizAnswers[block.id] !== undefined) {
                    if (i === block.correct) cls += ` ${styles.miniQuizOptCorrect}`;
                    else if (i === quizAnswers[block.id])
                      cls += ` ${styles.miniQuizOptWrong}`;
                  }
                  return (
                    <button
                      key={i}
                      className={cls}
                      onClick={() => answerQuiz(block.id, i)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        return null;
      })}

      {aiResponses.map((resp, i) => (
        <div key={i} className={styles.aiResponse}>
          <div className={styles.aiResponseHeader}>
            <span className={styles.aiResponseAvatar}>N</span>
            AI Response &mdash; &quot;{resp.question}&quot;
          </div>
          {resp.answer}
        </div>
      ))}

      <div className={styles.askBar}>
        <div className={styles.askInputRow}>
          <span className={styles.sparkle}>✨</span>
          <input
            className={styles.askInput}
            placeholder="Ask a question about these notes..."
            value={askInput}
            onChange={(e) => setAskInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askQuestion()}
          />
          <button className={styles.askSend} onClick={askQuestion}>
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}

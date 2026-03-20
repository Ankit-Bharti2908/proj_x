"use client";

import styles from "./Toast.module.css";

interface ToastItem {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface ToastProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

const ICONS: Record<string, string> = {
  success: "✓",
  error: "✗",
  info: "ℹ",
};

export default function Toast({ toasts, onDismiss }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div className={styles.container} aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`${styles.toast} ${styles[t.type]}`}
          onClick={() => onDismiss(t.id)}
          role="alert"
        >
          <span>{ICONS[t.type]}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

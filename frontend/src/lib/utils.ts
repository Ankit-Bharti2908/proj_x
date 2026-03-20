export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function getSubjectColor(subject: string): { color: string; bg: string } {
  const subjects: Record<string, { color: string; bg: string }> = {
    math: { color: "#3b82f6", bg: "#1e3a5f" },
    science: { color: "#22c55e", bg: "#1a3a2a" },
    english: { color: "#a78bfa", bg: "#2d2545" },
    history: { color: "#f59e0b", bg: "#3a2f1a" },
  };
  return subjects[subject] || { color: "#666", bg: "#333" };
}

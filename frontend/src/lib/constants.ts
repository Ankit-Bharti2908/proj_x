export const SUBJECTS = {
  math: { color: "#3b82f6", bg: "#1e3a5f", icon: "∑", label: "Math" },
  science: { color: "#22c55e", bg: "#1a3a2a", icon: "🔬", label: "Science" },
  english: { color: "#a78bfa", bg: "#2d2545", icon: "✎", label: "English" },
  history: { color: "#f59e0b", bg: "#3a2f1a", icon: "📜", label: "History" },
} as const;

export const MODES = [
  { id: "qa", icon: "💬", label: "Q&A", desc: "Ask any question" },
  { id: "quiz", icon: "🧠", label: "Quiz Me", desc: "Test your knowledge" },
  { id: "notes", icon: "📝", label: "Notes", desc: "Generate study notes" },
  { id: "flashcards", icon: "🃏", label: "Flashcards", desc: "Create flashcard decks" },
  { id: "lesson", icon: "📋", label: "Lesson Plan", desc: "Plan your lessons" },
  { id: "research", icon: "🔍", label: "Research", desc: "Deep dive into topics" },
  { id: "prep", icon: "🎯", label: "Prep Helper", desc: "Exam preparation" },
] as const;

export const LESSON_SECTION_ICONS: Record<string, string> = {
  objectives: "🎯",
  warmup: "☀️",
  activity: "📐",
  practice: "✏️",
  assessment: "📊",
  differentiation: "🔀",
};

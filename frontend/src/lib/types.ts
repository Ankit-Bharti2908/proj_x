/* ─── Subject & Mode ─── */

export type Subject = "math" | "science" | "english" | "history";

export type ModeId = "qa" | "quiz" | "notes" | "flashcards" | "lesson" | "research" | "prep";

export type ViewState = "home" | "chat" | "standalone" | "dashboard";

export type ArtifactType = "quiz" | "notes" | "lesson" | null;

export interface SubjectInfo {
  color: string;
  bg: string;
  icon: string;
  label: string;
}

export interface Mode {
  id: ModeId;
  icon: string;
  label: string;
  desc: string;
}

/* ─── Quiz ─── */

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
  hints: string[];
  explanation: string;
  theory: string;
}

/* ─── Notes ─── */

export interface NoteBlock {
  id: number;
  type: "heading" | "text" | "callout" | "expand" | "quiz";
  content: string;
  emoji?: string;
  expanded?: string;
  options?: string[];
  correct?: number;
}

export interface NotesData {
  title: string;
  subject: string;
  blocks: NoteBlock[];
}

/* ─── Lesson Plan ─── */

export interface LessonSection {
  id: number;
  type: string;
  title: string;
  duration?: string;
  content?: string;
  items?: string[];
}

export interface LessonData {
  title: string;
  grade: string;
  subject: string;
  duration: string;
  sections: LessonSection[];
}

/* ─── Chat ─── */

export interface ChatMessage {
  id: number;
  role: "user" | "ai";
  text: string;
}

/* ─── Sidebar Items ─── */

export interface SidebarChat {
  id: number;
  title: string;
  subject: string;
  time: string;
  unread?: boolean;
}

export interface SidebarNote {
  id: number;
  title: string;
  subject: string;
  pages: number;
  updated: string;
}

export interface SidebarQuiz {
  id: number;
  title: string;
  subject: string;
  score: number | null;
  questions: number;
}

export interface SidebarFlashcard {
  id: number;
  title: string;
  subject: string;
  cards: number;
  mastered: number;
}

export interface SidebarLesson {
  id: number;
  title: string;
  subject: string;
  grade: string;
  duration: string;
}

export interface SidebarData {
  chats: SidebarChat[];
  notes: SidebarNote[];
  quizzes: SidebarQuiz[];
  flashcards: SidebarFlashcard[];
  lessons: SidebarLesson[];
}

/* ─── Quiz Attempts ─── */

export interface QuizAttempt {
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
}

/* ─── User ─── */

export interface User {
  name: string;
  grade: string;
  avatar: string;
  streakCurrent: number;
}

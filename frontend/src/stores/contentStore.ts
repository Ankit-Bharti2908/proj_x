import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api";

interface QuizAttempt {
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
}

interface SidebarChat {
  id: string;
  title: string;
  subject: string;
  current_mode: string;
  message_count: number;
  last_message_at: string;
  updated_at: string;
}

interface SidebarNote {
  id: string;
  title: string;
  subject: string;
  block_count: number;
  read_time_min: number;
  updated_at: string;
}

interface SidebarQuiz {
  id: string;
  title: string;
  subject: string;
  question_count: number;
  best_score: number | null;
  attempt_count: number;
  created_at: string;
}

interface SidebarFlashcard {
  id: string;
  title: string;
  subject: string;
  card_count: number;
  mastered_count: number;
  updated_at: string;
}

interface SidebarLesson {
  id: string;
  title: string;
  subject: string;
  grade_level: string;
  duration_min: number;
  section_count: number;
  updated_at: string;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
  hints: string[];
  explanation: string;
  theory: string;
}

interface NoteBlock {
  id: number;
  type: "heading" | "text" | "callout" | "expand" | "quiz";
  content: string;
  emoji?: string;
  expanded?: string;
  options?: string[];
  correct?: number;
}

interface NotesData {
  title: string;
  subject: string;
  blocks: NoteBlock[];
}

interface LessonSection {
  id: number;
  type: string;
  title: string;
  duration?: string;
  content?: string;
  items?: string[];
}

interface LessonData {
  title: string;
  grade: string;
  subject: string;
  duration: string;
  sections: LessonSection[];
}

interface ContentState {
  // Sidebar lists
  chats: SidebarChat[];
  notes: SidebarNote[];
  quizzes: SidebarQuiz[];
  flashcards: SidebarFlashcard[];
  lessons: SidebarLesson[];

  // Active content
  activeQuiz: QuizQuestion[] | null;
  activeQuizMeta: { id: string; subject: string } | null;
  activeNotes: NotesData | null;
  activeLesson: LessonData | null;

  // Quiz attempt history
  quizAttemptHistory: QuizAttempt[];

  // Actions
  setChats: (chats: SidebarChat[]) => void;
  setNotes: (notes: SidebarNote[]) => void;
  setQuizzes: (quizzes: SidebarQuiz[]) => void;
  setFlashcards: (flashcards: SidebarFlashcard[]) => void;
  setLessons: (lessons: SidebarLesson[]) => void;
  setActiveQuiz: (quiz: QuizQuestion[] | null, meta?: { id: string; subject: string }) => void;
  setActiveNotes: (notes: NotesData | null) => void;
  setActiveLesson: (lesson: LessonData | null) => void;
  recordQuizAttempt: (quizId: string, score: number, totalQuestions: number) => void;

  // API actions
  fetchSidebarData: () => Promise<void>;
  fetchQuiz: (id: string) => Promise<void>;
  fetchNotes: (id: string) => Promise<void>;
  fetchLesson: (id: string) => Promise<void>;
}

// Mock data - used as initial state / fallback
const MOCK_CHATS: SidebarChat[] = [
  { id: "1", title: "Quadratic equations help", subject: "math", current_mode: "qa", message_count: 4, last_message_at: "2m ago", updated_at: "2m ago" },
  { id: "2", title: "Photosynthesis explained", subject: "science", current_mode: "qa", message_count: 2, last_message_at: "1h ago", updated_at: "1h ago" },
  { id: "3", title: "Essay structure tips", subject: "english", current_mode: "qa", message_count: 6, last_message_at: "3h ago", updated_at: "3h ago" },
  { id: "4", title: "World War II timeline", subject: "history", current_mode: "qa", message_count: 3, last_message_at: "Yesterday", updated_at: "Yesterday" },
];

const MOCK_NOTES: SidebarNote[] = [
  { id: "1", title: "Thermodynamics Laws", subject: "science", block_count: 3, read_time_min: 5, updated_at: "Today" },
  { id: "2", title: "Algebra Formulas", subject: "math", block_count: 5, read_time_min: 8, updated_at: "Yesterday" },
  { id: "3", title: "Shakespeare Analysis", subject: "english", block_count: 2, read_time_min: 3, updated_at: "2d ago" },
];

const MOCK_QUIZZES: SidebarQuiz[] = [
  { id: "1", title: "Calculus Chapter 4", subject: "math", best_score: 85, question_count: 20, attempt_count: 2, created_at: "Today" },
  { id: "2", title: "Cell Biology", subject: "science", best_score: null, question_count: 15, attempt_count: 0, created_at: "Yesterday" },
  { id: "3", title: "French Revolution", subject: "history", best_score: 92, question_count: 10, attempt_count: 1, created_at: "3d ago" },
];

const MOCK_FLASHCARDS: SidebarFlashcard[] = [
  { id: "1", title: "Physics Constants", subject: "science", card_count: 24, mastered_count: 18, updated_at: "Today" },
  { id: "2", title: "Vocabulary Set 12", subject: "english", card_count: 30, mastered_count: 22, updated_at: "Yesterday" },
];

const MOCK_LESSONS: SidebarLesson[] = [
  { id: "1", title: "Intro to Fractions", subject: "math", grade_level: "5th", duration_min: 45, section_count: 6, updated_at: "Today" },
  { id: "2", title: "Scientific Method", subject: "science", grade_level: "6th", duration_min: 60, section_count: 6, updated_at: "Yesterday" },
];

const MOCK_QUIZ_DATA: QuizQuestion[] = [
  {
    id: 1,
    question: "What is the derivative of f(x) = 3x² + 2x - 5?",
    options: ["f'(x) = 6x + 2", "f'(x) = 3x + 2", "f'(x) = 6x² + 2", "f'(x) = 6x - 5"],
    correct: 0,
    hints: [
      "Remember the power rule: d/dx(xⁿ) = nxⁿ⁻¹",
      "Apply the rule to each term separately",
      "The derivative of a constant is 0",
    ],
    explanation: "Using the power rule: d/dx(3x²) = 6x, d/dx(2x) = 2, d/dx(-5) = 0. So f'(x) = 6x + 2.",
    theory: "The Power Rule states that for any function f(x) = xⁿ, the derivative f'(x) = nxⁿ⁻¹. This is one of the most fundamental rules in calculus.",
  },
  {
    id: 2,
    question: "Which organelle is responsible for producing ATP in eukaryotic cells?",
    options: ["Nucleus", "Mitochondria", "Endoplasmic Reticulum", "Golgi Apparatus"],
    correct: 1,
    hints: ["Think about the 'powerhouse' of the cell", "This organelle has its own DNA"],
    explanation: "Mitochondria are the powerhouses of the cell, producing ATP through oxidative phosphorylation.",
    theory: "Mitochondria perform cellular respiration, converting glucose and oxygen into ATP through the Krebs cycle and electron transport chain.",
  },
  {
    id: 3,
    question: "In Shakespeare's 'Hamlet', what is the famous opening line of the 'To be or not to be' soliloquy about?",
    options: ["Revenge against Claudius", "The nature of existence and death", "His love for Ophelia", "The legitimacy of his throne"],
    correct: 1,
    hints: ["Consider the philosophical nature of the question itself", "Hamlet is contemplating something deeply personal"],
    explanation: "The soliloquy is Hamlet's philosophical meditation on whether it is better to endure life's suffering or to end it through death.",
    theory: "This soliloquy from Act 3, Scene 1 is one of the most analyzed passages in English literature.",
  },
];

const MOCK_NOTES_DATA: NotesData = {
  title: "Thermodynamics — Laws & Principles",
  subject: "science",
  blocks: [
    { id: 1, type: "heading", content: "First Law of Thermodynamics" },
    { id: 2, type: "text", content: "Energy cannot be created or destroyed, only transformed from one form to another. The total energy of an isolated system remains constant. This is also known as the Law of Conservation of Energy." },
    { id: 3, type: "callout", content: "Key Formula: ΔU = Q - W, where ΔU is the change in internal energy, Q is heat added, and W is work done by the system.", emoji: "💡" },
    { id: 4, type: "heading", content: "Second Law of Thermodynamics" },
    { id: 5, type: "text", content: "In any natural thermodynamic process, the total entropy of an isolated system always increases over time. Heat flows spontaneously from hot to cold bodies, never the reverse." },
    { id: 6, type: "quiz", content: "Quick Check: What happens to entropy in an isolated system?", options: ["Decreases", "Stays the same", "Always increases", "Depends on temperature"], correct: 2 },
    { id: 7, type: "heading", content: "Third Law of Thermodynamics" },
    { id: 8, type: "text", content: "As the temperature of a system approaches absolute zero (0 Kelvin), the entropy approaches a minimum value. It is impossible to reach absolute zero in a finite number of steps." },
    { id: 9, type: "expand", content: "Want to know more about absolute zero?", expanded: "Absolute zero (0 K or -273.15°C) is the theoretical lowest temperature. At this point, particles would have minimal kinetic energy. Scientists have come extremely close but never reached absolute zero." },
  ],
};

const MOCK_LESSON_DATA: LessonData = {
  title: "Introduction to Fractions",
  grade: "5th Grade",
  subject: "math",
  duration: "45 min",
  sections: [
    { id: 1, type: "objectives", title: "Learning Objectives", items: ["Understand what fractions represent", "Identify numerator and denominator", "Compare simple fractions", "Represent fractions visually"] },
    { id: 2, type: "warmup", title: "Warm-up Activity", duration: "5 min", content: "Pizza Sharing: Show students a picture of a pizza cut into 8 slices. Ask: 'If you eat 3 slices, what fraction of the pizza did you eat?' Have students discuss with a partner." },
    { id: 3, type: "activity", title: "Main Activity", duration: "20 min", content: "Fraction Bars Exploration: Distribute fraction bar manipulatives. Students work in groups to build equivalent fractions. Guide discovery: 1/2 = 2/4 = 4/8. Use visual models on the board." },
    { id: 4, type: "practice", title: "Guided Practice", duration: "10 min", content: "Interactive worksheet: Students shade fraction models, write fractions from visual representations, and match equivalent fractions. Circulate and provide support." },
    { id: 5, type: "assessment", title: "Exit Ticket", duration: "5 min", content: "3 quick questions: (1) Write the fraction for the shaded part, (2) Which is larger: 1/3 or 1/4?, (3) Name two equivalent fractions." },
    { id: 6, type: "differentiation", title: "Differentiation", content: "Below level: Use concrete manipulatives, focus on unit fractions. On level: Standard lesson activities. Above level: Introduce improper fractions and mixed numbers." },
  ],
};

export const useContentStore = create<ContentState>()(
  persist(
  (set) => ({
  chats: MOCK_CHATS,
  notes: MOCK_NOTES,
  quizzes: MOCK_QUIZZES,
  flashcards: MOCK_FLASHCARDS,
  lessons: MOCK_LESSONS,
  activeQuiz: MOCK_QUIZ_DATA,
  activeQuizMeta: { id: "mock", subject: "math" },
  activeNotes: MOCK_NOTES_DATA,
  activeLesson: MOCK_LESSON_DATA,
  quizAttemptHistory: [],

  setChats: (chats) => set({ chats }),
  setNotes: (notes) => set({ notes }),
  setQuizzes: (quizzes) => set({ quizzes }),
  setFlashcards: (flashcards) => set({ flashcards }),
  setLessons: (lessons) => set({ lessons }),
  setActiveQuiz: (activeQuiz, meta) => set({ activeQuiz, activeQuizMeta: meta || null }),
  setActiveNotes: (activeNotes) => set({ activeNotes }),
  setActiveLesson: (activeLesson) => set({ activeLesson }),

  recordQuizAttempt: (quizId, score, totalQuestions) => {
    const percentage = Math.round((score / totalQuestions) * 100);
    set((s) => ({
      quizAttemptHistory: [
        ...s.quizAttemptHistory,
        { quizId, score, totalQuestions, percentage, completedAt: new Date().toISOString() },
      ].slice(-50), // Keep last 50 attempts
    }));
  },

  fetchSidebarData: async () => {
    try {
      const [chats, quizzes, notes, flashcards, lessons] = await Promise.all([
        api.get<SidebarChat[]>("/v1/conversations"),
        api.get<SidebarQuiz[]>("/v1/quizzes"),
        api.get<SidebarNote[]>("/v1/notes"),
        api.get<SidebarFlashcard[]>("/v1/decks"),
        api.get<SidebarLesson[]>("/v1/lessons"),
      ]);
      set({ chats, quizzes, notes, flashcards, lessons });
    } catch {
      // Backend might not be running — keep mock/fallback data
    }
  },

  fetchQuiz: async (id: string) => {
    try {
      const data = await api.get<{ questions: QuizQuestion[] }>(`/v1/quizzes/${id}`);
      set({ activeQuiz: data.questions });
    } catch {
      // Keep existing active quiz data on error
    }
  },

  fetchNotes: async (id: string) => {
    try {
      const data = await api.get<NotesData>(`/v1/notes/${id}`);
      set({ activeNotes: data });
    } catch {
      // Keep existing active notes data on error
    }
  },

  fetchLesson: async (id: string) => {
    try {
      const data = await api.get<LessonData>(`/v1/lessons/${id}`);
      set({ activeLesson: data });
    } catch {
      // Keep existing active lesson data on error
    }
  },
}),
  {
    name: "neolearn-content",
    partialize: (state) => ({
      quizAttemptHistory: state.quizAttemptHistory,
    }),
    merge: (persisted, current) => ({
      ...current,
      ...(persisted as Partial<ContentState>),
    }),
  }
));

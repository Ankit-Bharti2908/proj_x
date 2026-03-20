export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: "streak" | "quiz" | "notes" | "mastery" | "exploration";
  threshold: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  // Streak
  { id: "streak_3", title: "Getting Started", description: "Maintain a 3-day streak", icon: "\u{1F525}", category: "streak", threshold: 3 },
  { id: "streak_7", title: "Week Warrior", description: "Maintain a 7-day streak", icon: "\u{1F525}", category: "streak", threshold: 7 },
  { id: "streak_30", title: "Monthly Master", description: "Maintain a 30-day streak", icon: "\u{1F48E}", category: "streak", threshold: 30 },
  // Quiz
  { id: "quiz_first", title: "First Quiz", description: "Complete your first quiz", icon: "\u{1F9E0}", category: "quiz", threshold: 1 },
  { id: "quiz_perfect", title: "Perfect Score", description: "Score 100% on a quiz", icon: "\u{2B50}", category: "quiz", threshold: 1 },
  { id: "quiz_10", title: "Quiz Champion", description: "Complete 10 quizzes", icon: "\u{1F3C6}", category: "quiz", threshold: 10 },
  // Notes
  { id: "notes_5", title: "Bookworm", description: "Read 5 sets of notes", icon: "\u{1F4DA}", category: "notes", threshold: 5 },
  { id: "notes_allquiz", title: "Active Reader", description: "Answer all inline quizzes in a note", icon: "\u{2728}", category: "notes", threshold: 1 },
  // Mastery
  { id: "flash_deck", title: "Card Collector", description: "Master an entire flashcard deck", icon: "\u{1F0CF}", category: "mastery", threshold: 1 },
  { id: "xp_500", title: "Rising Scholar", description: "Earn 500 total XP", icon: "\u{1F4C8}", category: "mastery", threshold: 500 },
  { id: "xp_2000", title: "Knowledge Seeker", description: "Earn 2000 total XP", icon: "\u{1F393}", category: "mastery", threshold: 2000 },
  // Exploration
  { id: "all_modes", title: "Explorer", description: "Try all 7 conversation modes", icon: "\u{1F5FA}\u{FE0F}", category: "exploration", threshold: 7 },
  { id: "all_subjects", title: "Renaissance", description: "Study all 4 subjects", icon: "\u{1F31F}", category: "exploration", threshold: 4 },
];

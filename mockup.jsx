import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// DESIGN SYSTEM & CONSTANTS
// ============================================================
const SUBJECTS = {
  math: { color: "#3b82f6", bg: "#1e3a5f", icon: "∑", label: "Math" },
  science: { color: "#22c55e", bg: "#1a3a2a", icon: "🔬", label: "Science" },
  english: { color: "#a78bfa", bg: "#2d2545", icon: "✎", label: "English" },
  history: { color: "#f59e0b", bg: "#3a2f1a", icon: "📜", label: "History" },
};

const MODES = [
  { id: "qa", icon: "💬", label: "Q&A", desc: "Ask any question" },
  { id: "quiz", icon: "🧠", label: "Quiz Me", desc: "Test your knowledge" },
  { id: "notes", icon: "📝", label: "Notes", desc: "Generate study notes" },
  { id: "flashcards", icon: "🃏", label: "Flashcards", desc: "Create flashcard decks" },
  { id: "lesson", icon: "📋", label: "Lesson Plan", desc: "Plan your lessons" },
  { id: "research", icon: "🔍", label: "Research", desc: "Deep dive into topics" },
  { id: "prep", icon: "🎯", label: "Prep Helper", desc: "Exam preparation" },
];

// ============================================================
// MOCK DATA
// ============================================================
const SIDEBAR_DATA = {
  chats: [
    { id: 1, title: "Quadratic equations help", subject: "math", time: "2m ago", unread: true },
    { id: 2, title: "Photosynthesis explained", subject: "science", time: "1h ago" },
    { id: 3, title: "Essay structure tips", subject: "english", time: "3h ago" },
    { id: 4, title: "World War II timeline", subject: "history", time: "Yesterday" },
  ],
  notes: [
    { id: 1, title: "Thermodynamics Laws", subject: "science", pages: 3, updated: "Today" },
    { id: 2, title: "Algebra Formulas", subject: "math", pages: 5, updated: "Yesterday" },
    { id: 3, title: "Shakespeare Analysis", subject: "english", pages: 2, updated: "2d ago" },
  ],
  quizzes: [
    { id: 1, title: "Calculus Chapter 4", subject: "math", score: 85, questions: 20 },
    { id: 2, title: "Cell Biology", subject: "science", score: null, questions: 15 },
    { id: 3, title: "French Revolution", subject: "history", score: 92, questions: 10 },
  ],
  flashcards: [
    { id: 1, title: "Physics Constants", subject: "science", cards: 24, mastered: 18 },
    { id: 2, title: "Vocabulary Set 12", subject: "english", cards: 30, mastered: 22 },
  ],
  lessons: [
    { id: 1, title: "Intro to Fractions", subject: "math", grade: "5th", duration: "45min" },
    { id: 2, title: "Scientific Method", subject: "science", grade: "6th", duration: "60min" },
  ],
};

const QUIZ_DATA = [
  {
    id: 1, question: "What is the derivative of f(x) = 3x² + 2x - 5?",
    options: ["f'(x) = 6x + 2", "f'(x) = 3x + 2", "f'(x) = 6x² + 2", "f'(x) = 6x - 5"],
    correct: 0,
    hints: ["Remember the power rule: d/dx(xⁿ) = nxⁿ⁻¹", "Apply the rule to each term separately", "The derivative of a constant is 0"],
    explanation: "Using the power rule: d/dx(3x²) = 6x, d/dx(2x) = 2, d/dx(-5) = 0. So f'(x) = 6x + 2.",
    theory: "The Power Rule states that for any function f(x) = xⁿ, the derivative f'(x) = nxⁿ⁻¹. This is one of the most fundamental rules in calculus. When applied to polynomials, you differentiate each term independently and sum the results (Sum Rule)."
  },
  {
    id: 2, question: "Which organelle is responsible for producing ATP in eukaryotic cells?",
    options: ["Nucleus", "Mitochondria", "Endoplasmic Reticulum", "Golgi Apparatus"],
    correct: 1,
    hints: ["Think about the 'powerhouse' of the cell", "This organelle has its own DNA"],
    explanation: "Mitochondria are the powerhouses of the cell, producing ATP through oxidative phosphorylation.",
    theory: "Mitochondria perform cellular respiration, converting glucose and oxygen into ATP (adenosine triphosphate) through a series of reactions including the Krebs cycle and electron transport chain. They are unique in having their own circular DNA, suggesting an endosymbiotic origin."
  },
  {
    id: 3, question: "In Shakespeare's 'Hamlet', what is the famous opening line of the 'To be or not to be' soliloquy about?",
    options: ["Revenge against Claudius", "The nature of existence and death", "His love for Ophelia", "The legitimacy of his throne"],
    correct: 1,
    hints: ["Consider the philosophical nature of the question itself", "Hamlet is contemplating something deeply personal"],
    explanation: "The soliloquy is Hamlet's philosophical meditation on whether it is better to endure life's suffering or to end it through death.",
    theory: "This soliloquy from Act 3, Scene 1 is one of the most analyzed passages in English literature. Hamlet weighs the pain of living ('the slings and arrows of outrageous fortune') against the uncertainty of death ('the undiscovered country'). It reflects Renaissance humanism's engagement with classical philosophical questions about mortality."
  },
];

const NOTES_DATA = {
  title: "Thermodynamics — Laws & Principles",
  subject: "science",
  blocks: [
    { id: 1, type: "heading", content: "First Law of Thermodynamics" },
    { id: 2, type: "text", content: "Energy cannot be created or destroyed, only transformed from one form to another. The total energy of an isolated system remains constant. This is also known as the Law of Conservation of Energy." },
    { id: 3, type: "callout", content: "💡 Key Formula: ΔU = Q - W, where ΔU is the change in internal energy, Q is heat added, and W is work done by the system.", emoji: "💡" },
    { id: 4, type: "heading", content: "Second Law of Thermodynamics" },
    { id: 5, type: "text", content: "In any natural thermodynamic process, the total entropy of an isolated system always increases over time. Heat flows spontaneously from hot to cold bodies, never the reverse." },
    { id: 6, type: "quiz", content: "Quick Check: What happens to entropy in an isolated system?", options: ["Decreases", "Stays the same", "Always increases", "Depends on temperature"], correct: 2 },
    { id: 7, type: "heading", content: "Third Law of Thermodynamics" },
    { id: 8, type: "text", content: "As the temperature of a system approaches absolute zero (0 Kelvin), the entropy approaches a minimum value. It is impossible to reach absolute zero in a finite number of steps." },
    { id: 9, type: "expand", content: "Want to know more about absolute zero?", expanded: "Absolute zero (0 K or -273.15°C) is the theoretical lowest temperature. At this point, particles would have minimal kinetic energy. Scientists have come extremely close but never reached absolute zero. The closest recorded temperature is about 100 picokelvin above absolute zero, achieved in laboratories." },
  ],
};

const LESSON_DATA = {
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

// ============================================================
// STYLE CONSTANTS
// ============================================================
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=JetBrains+Mono:wght@400;500&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --bg-primary: #0c0c0f;
    --bg-secondary: #141418;
    --bg-tertiary: #1c1c22;
    --bg-elevated: #222228;
    --bg-hover: #2a2a32;
    --border: #2a2a32;
    --border-subtle: #1e1e25;
    --text-primary: #e8e8ed;
    --text-secondary: #8b8b9e;
    --text-tertiary: #5a5a6e;
    --accent: #6366f1;
    --accent-soft: rgba(99,102,241,0.12);
    --accent-glow: rgba(99,102,241,0.25);
    --success: #22c55e;
    --success-soft: rgba(34,197,94,0.12);
    --warning: #f59e0b;
    --warning-soft: rgba(245,158,11,0.12);
    --error: #ef4444;
    --error-soft: rgba(239,68,68,0.12);
    --font: 'DM Sans', -apple-system, sans-serif;
    --mono: 'JetBrains Mono', monospace;
    --radius: 12px;
    --radius-sm: 8px;
    --radius-lg: 16px;
    --sidebar-width: 272px;
    --transition: 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  body { font-family: var(--font); background: var(--bg-primary); color: var(--text-primary); }

  .app-container {
    display: flex;
    height: 100vh;
    width: 100%;
    overflow: hidden;
    background: var(--bg-primary);
  }

  /* ---- Scrollbar ---- */
  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--text-tertiary); }

  /* ---- SIDEBAR ---- */
  .sidebar {
    width: var(--sidebar-width);
    min-width: var(--sidebar-width);
    background: var(--bg-secondary);
    border-right: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    height: 100vh;
    transition: all var(--transition);
    z-index: 20;
  }
  .sidebar.collapsed {
    width: 60px;
    min-width: 60px;
  }
  .sidebar-header {
    padding: 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid var(--border-subtle);
    min-height: 60px;
  }
  .sidebar-logo {
    width: 32px; height: 32px;
    background: linear-gradient(135deg, #6366f1, #a78bfa);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; font-weight: 700; color: white;
    flex-shrink: 0;
  }
  .sidebar-brand {
    font-size: 17px; font-weight: 700;
    background: linear-gradient(135deg, #c7c8ff, #e0b0ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    letter-spacing: -0.3px;
  }
  .sidebar-toggle {
    margin-left: auto;
    background: none; border: none; color: var(--text-tertiary);
    cursor: pointer; padding: 4px; border-radius: 6px;
    transition: all var(--transition);
    font-size: 16px;
  }
  .sidebar-toggle:hover { color: var(--text-secondary); background: var(--bg-hover); }

  .sidebar-search {
    margin: 12px 12px 8px;
    position: relative;
  }
  .sidebar-search input {
    width: 100%;
    padding: 8px 12px 8px 34px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: var(--font);
    font-size: 13px;
    outline: none;
    transition: all var(--transition);
  }
  .sidebar-search input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }
  .sidebar-search input::placeholder { color: var(--text-tertiary); }
  .sidebar-search-icon {
    position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
    color: var(--text-tertiary); font-size: 14px; pointer-events: none;
  }
  .sidebar-search-kbd {
    position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
    background: var(--bg-elevated); color: var(--text-tertiary);
    font-size: 10px; padding: 2px 6px; border-radius: 4px;
    font-family: var(--mono); border: 1px solid var(--border);
  }

  .sidebar-section { padding: 4px 0; }
  .sidebar-section-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 6px 16px; cursor: pointer;
    color: var(--text-tertiary); font-size: 11px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.8px;
    transition: color var(--transition);
  }
  .sidebar-section-header:hover { color: var(--text-secondary); }
  .sidebar-section-badge {
    background: var(--accent); color: white;
    font-size: 10px; padding: 1px 6px; border-radius: 10px;
    font-weight: 600; min-width: 18px; text-align: center;
  }
  .sidebar-new-btn {
    padding: 6px 16px;
  }
  .sidebar-new-btn button {
    width: 100%;
    padding: 8px;
    background: linear-gradient(135deg, rgba(99,102,241,0.15), rgba(167,139,250,0.1));
    border: 1px dashed rgba(99,102,241,0.3);
    border-radius: var(--radius-sm);
    color: var(--accent);
    font-family: var(--font);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition);
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .sidebar-new-btn button:hover {
    background: linear-gradient(135deg, rgba(99,102,241,0.25), rgba(167,139,250,0.18));
    border-color: var(--accent);
  }
  .sidebar-items { overflow: hidden; }
  .sidebar-item {
    display: flex; align-items: center; gap: 10px;
    padding: 7px 16px; cursor: pointer;
    transition: all var(--transition);
    border-radius: 0;
    position: relative;
  }
  .sidebar-item:hover { background: var(--bg-hover); }
  .sidebar-item.active {
    background: var(--accent-soft);
  }
  .sidebar-item.active::before {
    content: '';
    position: absolute; left: 0; top: 50%; transform: translateY(-50%);
    width: 3px; height: 20px;
    background: var(--accent);
    border-radius: 0 3px 3px 0;
  }
  .sidebar-item-dot {
    width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
  }
  .sidebar-item-content { flex: 1; min-width: 0; }
  .sidebar-item-title {
    font-size: 13px; font-weight: 450;
    color: var(--text-primary);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .sidebar-item-meta {
    font-size: 11px; color: var(--text-tertiary); margin-top: 1px;
  }
  .sidebar-item-badge {
    font-size: 11px; padding: 1px 8px; border-radius: 6px;
    font-weight: 600; font-family: var(--mono);
  }
  .sidebar-scroll {
    flex: 1; overflow-y: auto; padding-bottom: 12px;
  }

  .sidebar-user {
    padding: 12px 16px;
    border-top: 1px solid var(--border-subtle);
    display: flex; align-items: center; gap: 10px;
  }
  .sidebar-avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; font-weight: 600; color: white; flex-shrink: 0;
  }
  .sidebar-user-info { flex: 1; min-width: 0; }
  .sidebar-user-name { font-size: 13px; font-weight: 500; }
  .sidebar-user-role { font-size: 11px; color: var(--text-tertiary); }
  .sidebar-streak {
    display: flex; align-items: center; gap: 4px;
    font-size: 12px; color: var(--warning); font-weight: 600;
  }

  /* ---- MAIN CONTENT ---- */
  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    position: relative;
  }

  /* ---- HOME VIEW ---- */
  .home-view {
    flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 40px 24px;
    position: relative;
    overflow-y: auto;
  }
  .home-glow {
    position: absolute;
    width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%);
    top: 10%; left: 50%; transform: translateX(-50%);
    pointer-events: none;
  }
  .home-greeting {
    font-size: 40px; font-weight: 700;
    text-align: center;
    margin-bottom: 8px;
    letter-spacing: -1.2px;
    line-height: 1.15;
    position: relative;
  }
  .home-greeting span {
    background: linear-gradient(135deg, #e8e8ed 30%, #a78bfa 60%, #6366f1 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .home-subtitle {
    font-size: 16px;
    color: var(--text-secondary);
    text-align: center;
    margin-bottom: 36px;
    max-width: 460px;
    line-height: 1.5;
  }

  .home-input-wrapper {
    width: 100%;
    max-width: 680px;
    position: relative;
    margin-bottom: 24px;
  }
  .home-input {
    width: 100%;
    padding: 16px 52px 16px 20px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    color: var(--text-primary);
    font-family: var(--font);
    font-size: 15px;
    outline: none;
    transition: all var(--transition);
  }
  .home-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 4px var(--accent-soft), 0 8px 32px rgba(0,0,0,0.3);
  }
  .home-input::placeholder { color: var(--text-tertiary); }
  .home-send-btn {
    position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
    width: 36px; height: 36px;
    background: var(--accent);
    border: none; border-radius: 10px;
    color: white; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
    transition: all var(--transition);
  }
  .home-send-btn:hover { background: #5558e6; transform: translateY(-50%) scale(1.05); }

  .home-modes {
    display: flex; flex-wrap: wrap; gap: 8px;
    justify-content: center;
    max-width: 680px;
    margin-bottom: 36px;
  }
  .home-mode-chip {
    display: flex; align-items: center; gap: 6px;
    padding: 8px 16px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: 100px;
    color: var(--text-secondary);
    font-size: 13px; font-weight: 450;
    cursor: pointer;
    transition: all var(--transition);
    font-family: var(--font);
  }
  .home-mode-chip:hover {
    border-color: var(--accent);
    color: var(--text-primary);
    background: var(--accent-soft);
  }
  .home-mode-chip.active {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: #a5b4fc;
  }

  .home-suggestions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    max-width: 680px;
    width: 100%;
  }
  .home-suggestion {
    padding: 14px 16px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius);
    cursor: pointer;
    transition: all var(--transition);
  }
  .home-suggestion:hover {
    border-color: var(--border);
    background: var(--bg-tertiary);
    transform: translateY(-1px);
  }
  .home-suggestion-title {
    font-size: 13px; font-weight: 500;
    color: var(--text-primary);
    margin-bottom: 3px;
  }
  .home-suggestion-desc {
    font-size: 12px; color: var(--text-tertiary);
  }

  /* ---- STANDALONE ARTIFACT VIEW ---- */
  .standalone-view {
    flex: 1; display: flex; flex-direction: column; overflow: hidden;
  }
  .standalone-header {
    padding: 12px 20px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex; align-items: center; gap: 12px;
    min-height: 52px;
    background: var(--bg-secondary);
  }
  .standalone-header-title {
    font-size: 14px; font-weight: 600; flex: 1;
  }
  .standalone-back-btn {
    background: none; border: 1px solid var(--border);
    color: var(--text-secondary); padding: 5px 12px;
    border-radius: 6px; font-size: 12px; cursor: pointer;
    font-family: var(--font);
    transition: all var(--transition);
    display: flex; align-items: center; gap: 5px;
  }
  .standalone-back-btn:hover {
    border-color: var(--accent); color: var(--text-primary);
  }

  /* ---- CHAT VIEW ---- */
  .chat-view {
    flex: 1; display: flex; overflow: hidden;
  }
  .chat-panel {
    flex: 1; display: flex; flex-direction: column;
    min-width: 0;
  }
  .chat-header {
    padding: 12px 20px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex; align-items: center; gap: 12px;
    min-height: 52px;
    background: var(--bg-secondary);
  }
  .chat-header-title {
    font-size: 14px; font-weight: 600;
    flex: 1;
  }
  .chat-header-tag {
    font-size: 11px; padding: 3px 10px; border-radius: 100px;
    font-weight: 500;
  }
  .chat-messages {
    flex: 1; overflow-y: auto; padding: 20px;
    display: flex; flex-direction: column; gap: 16px;
  }
  .chat-msg {
    display: flex; gap: 12px;
    max-width: 85%;
    animation: msgIn 0.3s ease;
  }
  @keyframes msgIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .chat-msg.user { margin-left: auto; flex-direction: row-reverse; }
  .chat-msg-avatar {
    width: 30px; height: 30px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; flex-shrink: 0; margin-top: 2px;
  }
  .chat-msg-avatar.ai {
    background: linear-gradient(135deg, #6366f1, #a78bfa);
    color: white; font-weight: 700; font-size: 12px;
  }
  .chat-msg-avatar.user-av {
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    color: white; font-weight: 600;
  }
  .chat-msg-bubble {
    padding: 12px 16px;
    border-radius: var(--radius);
    font-size: 14px; line-height: 1.6;
  }
  .chat-msg.ai .chat-msg-bubble {
    background: var(--bg-tertiary);
    border: 1px solid var(--border-subtle);
    color: var(--text-primary);
  }
  .chat-msg.user .chat-msg-bubble {
    background: var(--accent);
    color: white;
    border-radius: var(--radius) 4px var(--radius) var(--radius);
  }
  .chat-msg-actions {
    display: flex; gap: 4px; margin-top: 6px;
  }
  .chat-msg-action {
    padding: 4px 10px; font-size: 11px;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-tertiary);
    cursor: pointer;
    transition: all var(--transition);
    font-family: var(--font);
  }
  .chat-msg-action:hover {
    color: var(--text-secondary); border-color: var(--accent);
  }

  .chat-input-area {
    padding: 12px 20px 16px;
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
  }
  .chat-mode-bar {
    display: flex; gap: 4px; margin-bottom: 8px; flex-wrap: wrap;
  }
  .chat-mode-pill {
    padding: 4px 12px; font-size: 12px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: 100px;
    color: var(--text-tertiary);
    cursor: pointer; font-family: var(--font);
    transition: all var(--transition);
    display: flex; align-items: center; gap: 4px;
  }
  .chat-mode-pill:hover, .chat-mode-pill.active {
    border-color: var(--accent);
    color: #a5b4fc;
    background: var(--accent-soft);
  }
  .chat-input-row {
    display: flex; gap: 8px; align-items: flex-end;
  }
  .chat-input {
    flex: 1; padding: 10px 14px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    color: var(--text-primary);
    font-family: var(--font);
    font-size: 14px;
    outline: none; resize: none;
    min-height: 42px; max-height: 120px;
    transition: border-color var(--transition);
  }
  .chat-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }
  .chat-send {
    width: 42px; height: 42px;
    background: var(--accent); border: none;
    border-radius: var(--radius);
    color: white; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
    transition: all var(--transition);
  }
  .chat-send:hover { background: #5558e6; }

  /* ---- ARTIFACT PANEL ---- */
  .artifact-panel {
    width: 50%;
    max-width: 600px;
    border-left: 1px solid var(--border-subtle);
    display: flex; flex-direction: column;
    background: var(--bg-primary);
    animation: slideIn 0.3s ease;
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  .artifact-header {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex; align-items: center; gap: 10px;
    background: var(--bg-secondary);
    min-height: 52px;
  }
  .artifact-header-title { font-size: 14px; font-weight: 600; flex: 1; }
  .artifact-header-btn {
    background: none; border: 1px solid var(--border);
    color: var(--text-secondary); padding: 5px 10px;
    border-radius: 6px; font-size: 12px; cursor: pointer;
    font-family: var(--font);
    transition: all var(--transition);
  }
  .artifact-header-btn:hover {
    border-color: var(--accent); color: var(--text-primary);
  }
  .artifact-close {
    background: none; border: none; color: var(--text-tertiary);
    cursor: pointer; font-size: 18px; padding: 4px;
    border-radius: 6px; transition: all var(--transition);
  }
  .artifact-close:hover { color: var(--text-primary); background: var(--bg-hover); }
  .artifact-body {
    flex: 1; overflow-y: auto; padding: 20px;
  }

  /* ---- QUIZ VIEW ---- */
  .quiz-container { max-width: 600px; margin: 0 auto; width: 100%; }
  .quiz-progress-bar {
    width: 100%;
    height: 6px;
    background: var(--bg-elevated);
    border-radius: 100px;
    margin-bottom: 24px;
    overflow: hidden;
  }
  .quiz-progress-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent), #a78bfa);
    border-radius: 100px;
    transition: width 0.5s ease;
  }
  .quiz-question-num {
    font-size: 12px; color: var(--text-tertiary);
    font-weight: 600; text-transform: uppercase;
    letter-spacing: 1px; margin-bottom: 8px;
  }
  .quiz-question {
    font-size: 18px; font-weight: 600;
    line-height: 1.4; margin-bottom: 24px;
    letter-spacing: -0.3px;
  }
  .quiz-options { display: flex; flex-direction: column; gap: 10px; }
  .quiz-option {
    padding: 14px 16px;
    background: var(--bg-tertiary);
    border: 1.5px solid var(--border);
    border-radius: var(--radius);
    cursor: pointer;
    font-size: 14px; font-weight: 450;
    transition: all var(--transition);
    display: flex; align-items: center; gap: 12px;
    font-family: var(--font);
    color: var(--text-primary);
    text-align: left; width: 100%;
  }
  .quiz-option:hover:not(.disabled) {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .quiz-option.correct {
    border-color: var(--success);
    background: var(--success-soft);
    color: var(--success);
  }
  .quiz-option.incorrect {
    border-color: var(--error);
    background: var(--error-soft);
    color: var(--error);
  }
  .quiz-option.disabled { cursor: default; opacity: 0.6; }
  .quiz-option.disabled.correct { opacity: 1; }
  .quiz-option-letter {
    width: 28px; height: 28px;
    border-radius: 8px;
    background: var(--bg-elevated);
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 600;
    flex-shrink: 0;
    font-family: var(--mono);
  }
  .quiz-option.correct .quiz-option-letter { background: var(--success); color: white; }
  .quiz-option.incorrect .quiz-option-letter { background: var(--error); color: white; }

  .quiz-actions {
    display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap;
  }
  .quiz-action-btn {
    padding: 8px 16px;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 13px; font-weight: 500;
    cursor: pointer; font-family: var(--font);
    transition: all var(--transition);
    display: flex; align-items: center; gap: 6px;
  }
  .quiz-action-btn:hover {
    border-color: var(--accent); color: var(--text-primary);
    background: var(--accent-soft);
  }
  .quiz-action-btn.primary {
    background: var(--accent); border-color: var(--accent); color: white;
  }
  .quiz-action-btn.primary:hover { background: #5558e6; }

  .quiz-explanation {
    margin-top: 16px;
    padding: 14px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius);
    font-size: 13px; line-height: 1.6;
    color: var(--text-secondary);
    animation: fadeIn 0.3s ease;
  }
  .quiz-explanation-title {
    font-size: 12px; font-weight: 600; color: var(--success);
    text-transform: uppercase; letter-spacing: 0.5px;
    margin-bottom: 6px;
  }
  .quiz-theory {
    margin-top: 12px; padding-top: 12px;
    border-top: 1px solid var(--border-subtle);
  }
  .quiz-theory-title {
    font-size: 12px; font-weight: 600; color: var(--accent);
    margin-bottom: 6px; letter-spacing: 0.3px;
  }
  .quiz-hint {
    margin-top: 8px; padding: 10px 14px;
    background: var(--warning-soft);
    border: 1px solid rgba(245,158,11,0.2);
    border-radius: var(--radius-sm);
    font-size: 13px; color: var(--warning);
    animation: fadeIn 0.3s ease;
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .quiz-score-card {
    text-align: center; padding: 40px 20px;
    animation: scoreIn 0.5s ease;
  }
  @keyframes scoreIn {
    from { opacity: 0; transform: scale(0.9); }
    to { opacity: 1; transform: scale(1); }
  }
  .quiz-score-emoji { font-size: 56px; margin-bottom: 16px; }
  .quiz-score-value {
    font-size: 48px; font-weight: 700;
    background: linear-gradient(135deg, var(--accent), #a78bfa);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    margin-bottom: 8px; letter-spacing: -2px;
  }
  .quiz-score-label { font-size: 14px; color: var(--text-secondary); margin-bottom: 24px; }
  .quiz-score-stats {
    display: flex; gap: 20px; justify-content: center; margin-bottom: 24px;
  }
  .quiz-score-stat {
    text-align: center;
  }
  .quiz-score-stat-value { font-size: 20px; font-weight: 600; }
  .quiz-score-stat-label { font-size: 11px; color: var(--text-tertiary); margin-top: 2px; }

  /* ---- NOTES VIEW ---- */
  .notes-container { max-width: 700px; margin: 0 auto; width: 100%; }
  .notes-header-area {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-subtle);
  }
  .notes-subject-tag {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 3px 10px; border-radius: 100px;
    font-size: 11px; font-weight: 600;
    margin-bottom: 8px;
  }
  .notes-title {
    font-size: 26px; font-weight: 700;
    letter-spacing: -0.8px;
    margin-bottom: 6px;
  }
  .notes-meta {
    font-size: 12px; color: var(--text-tertiary);
    display: flex; gap: 12px;
  }

  .note-block {
    margin-bottom: 12px;
    position: relative;
    padding-left: 4px;
    transition: all var(--transition);
  }
  .note-block:hover {
    background: rgba(255,255,255,0.02);
    border-radius: var(--radius-sm);
  }
  .note-block-heading {
    font-size: 18px; font-weight: 600;
    margin: 20px 0 8px; letter-spacing: -0.3px;
    color: var(--text-primary);
  }
  .note-block-text {
    font-size: 14px; line-height: 1.7;
    color: var(--text-secondary);
  }
  .note-block-callout {
    padding: 12px 16px;
    background: var(--accent-soft);
    border-left: 3px solid var(--accent);
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
    font-size: 14px; line-height: 1.6;
    color: #a5b4fc;
    font-family: var(--mono);
    font-size: 13px;
  }
  .note-block-expand {
    padding: 10px 14px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all var(--transition);
  }
  .note-block-expand:hover { border-color: var(--accent); }
  .note-block-expand-header {
    display: flex; align-items: center; gap: 8px;
    font-size: 13px; font-weight: 500; color: var(--accent);
  }
  .note-block-expand-content {
    margin-top: 10px; padding-top: 10px;
    border-top: 1px solid var(--border-subtle);
    font-size: 13px; line-height: 1.6;
    color: var(--text-secondary);
    animation: fadeIn 0.3s ease;
  }

  .note-mini-quiz {
    padding: 14px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    margin: 12px 0;
  }
  .note-mini-quiz-label {
    font-size: 11px; font-weight: 600; color: var(--warning);
    text-transform: uppercase; letter-spacing: 0.6px;
    margin-bottom: 8px;
  }
  .note-mini-quiz-q {
    font-size: 14px; font-weight: 500; margin-bottom: 10px;
  }
  .note-mini-quiz-opts {
    display: flex; flex-direction: column; gap: 6px;
  }
  .note-mini-quiz-opt {
    padding: 8px 12px; font-size: 13px;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all var(--transition);
    font-family: var(--font);
    color: var(--text-primary);
    text-align: left; width: 100%;
  }
  .note-mini-quiz-opt:hover:not(.answered) { border-color: var(--accent); }
  .note-mini-quiz-opt.correct-answer { border-color: var(--success); background: var(--success-soft); color: var(--success); }
  .note-mini-quiz-opt.wrong-answer { border-color: var(--error); background: var(--error-soft); color: var(--error); }

  .note-ask-bar {
    position: sticky; bottom: 0;
    padding: 12px 0;
    background: linear-gradient(transparent, var(--bg-primary) 30%);
  }
  .note-ask-input-row {
    display: flex; gap: 8px; align-items: center;
    padding: 8px 12px;
    background: var(--bg-tertiary);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    transition: all var(--transition);
  }
  .note-ask-input-row:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-soft);
  }
  .note-ask-input {
    flex: 1; background: none; border: none;
    color: var(--text-primary);
    font-family: var(--font); font-size: 13px;
    outline: none;
  }
  .note-ask-input::placeholder { color: var(--text-tertiary); }
  .note-ask-send {
    background: var(--accent); border: none;
    color: white; width: 28px; height: 28px;
    border-radius: 8px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; flex-shrink: 0;
    transition: all var(--transition);
  }
  .note-ask-send:hover { background: #5558e6; }

  .note-ai-response {
    margin: 12px 0;
    padding: 12px 14px;
    background: linear-gradient(135deg, rgba(99,102,241,0.08), rgba(167,139,250,0.05));
    border: 1px solid rgba(99,102,241,0.2);
    border-radius: var(--radius);
    font-size: 13px; line-height: 1.6;
    color: var(--text-secondary);
    animation: fadeIn 0.3s ease;
  }
  .note-ai-response-header {
    display: flex; align-items: center; gap: 6px;
    font-size: 11px; font-weight: 600; color: var(--accent);
    margin-bottom: 6px;
  }

  /* ---- LESSON PLAN VIEW ---- */
  .lesson-container { max-width: 700px; margin: 0 auto; width: 100%; }
  .lesson-header-area {
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--border-subtle);
  }
  .lesson-title {
    font-size: 24px; font-weight: 700; letter-spacing: -0.6px;
    margin-bottom: 8px;
  }
  .lesson-meta-row {
    display: flex; gap: 16px; flex-wrap: wrap;
  }
  .lesson-meta-tag {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 4px 12px; border-radius: 100px;
    font-size: 12px; font-weight: 500;
    background: var(--bg-tertiary); color: var(--text-secondary);
    border: 1px solid var(--border);
  }

  .lesson-card {
    padding: 16px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius);
    margin-bottom: 10px;
    transition: all var(--transition);
    cursor: grab;
  }
  .lesson-card:hover {
    border-color: var(--border);
    box-shadow: 0 2px 12px rgba(0,0,0,0.15);
  }
  .lesson-card-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 10px;
  }
  .lesson-card-title {
    font-size: 14px; font-weight: 600;
    display: flex; align-items: center; gap: 8px;
  }
  .lesson-card-icon {
    font-size: 16px;
  }
  .lesson-card-duration {
    font-size: 11px; color: var(--text-tertiary);
    background: var(--bg-elevated);
    padding: 2px 8px; border-radius: 100px;
  }
  .lesson-card-content {
    font-size: 13px; line-height: 1.6;
    color: var(--text-secondary);
  }
  .lesson-card-items {
    list-style: none; padding: 0;
  }
  .lesson-card-items li {
    padding: 4px 0 4px 16px;
    position: relative;
    font-size: 13px; color: var(--text-secondary);
  }
  .lesson-card-items li::before {
    content: '✓';
    position: absolute; left: 0;
    color: var(--success); font-size: 12px;
  }
  .lesson-card-actions {
    display: flex; gap: 6px; margin-top: 10px;
  }
  .lesson-card-action {
    padding: 4px 10px; font-size: 11px;
    background: var(--bg-elevated);
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-tertiary);
    cursor: pointer; font-family: var(--font);
    transition: all var(--transition);
  }
  .lesson-card-action:hover { color: var(--accent); border-color: var(--accent); }

  /* ---- CONFETTI ---- */
  .confetti-container {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none; z-index: 1000;
    overflow: hidden;
  }
  .confetti-piece {
    position: absolute;
    width: 10px; height: 10px;
    animation: confettiFall 1.5s ease-out forwards;
  }
  @keyframes confettiFall {
    0% { transform: translateY(-20px) rotate(0deg) scale(1); opacity: 1; }
    100% { transform: translateY(100vh) rotate(720deg) scale(0); opacity: 0; }
  }

  /* ---- STATS BAR ---- */
  .stats-bar {
    display: flex; gap: 16px; padding: 12px 20px;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border-subtle);
  }
  .stat-item {
    display: flex; align-items: center; gap: 6px;
  }
  .stat-icon { font-size: 14px; }
  .stat-value { font-size: 13px; font-weight: 600; color: var(--text-primary); }
  .stat-label { font-size: 11px; color: var(--text-tertiary); }

  /* ---- TAB BAR ---- */
  .tab-bar {
    display: flex; gap: 2px; padding: 8px 20px;
    border-bottom: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
  }
  .tab-item {
    padding: 6px 14px;
    border-radius: var(--radius-sm);
    font-size: 13px; font-weight: 450;
    color: var(--text-tertiary);
    cursor: pointer;
    transition: all var(--transition);
    font-family: var(--font);
    background: none; border: none;
  }
  .tab-item:hover { color: var(--text-secondary); background: var(--bg-hover); }
  .tab-item.active { color: var(--text-primary); background: var(--accent-soft); }
`;

// ============================================================
// CONFETTI COMPONENT
// ============================================================
function Confetti({ active }) {
  if (!active) return null;
  const colors = ["#6366f1", "#a78bfa", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#ec4899"];
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: colors[Math.floor(Math.random() * colors.length)],
    delay: Math.random() * 0.5,
    size: 6 + Math.random() * 8,
    shape: Math.random() > 0.5 ? "50%" : "2px",
  }));
  return (
    <div className="confetti-container">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            width: p.size,
            height: p.size,
            borderRadius: p.shape,
          }}
        />
      ))}
    </div>
  );
}

// ============================================================
// SIDEBAR COMPONENT
// ============================================================
function Sidebar({ collapsed, onToggle, activeView, onNavigate, activeSidebarItem }) {
  const [expandedSections, setExpandedSections] = useState({
    chats: true, notes: true, quizzes: true, flashcards: false, lessons: false,
  });
  const toggleSection = (s) => setExpandedSections((p) => ({ ...p, [s]: !p[s] }));

  const sections = [
    { key: "chats", label: "Chats", icon: "💬", data: SIDEBAR_DATA.chats, badge: 1 },
    { key: "notes", label: "Notes", icon: "📝", data: SIDEBAR_DATA.notes, badge: 0 },
    { key: "quizzes", label: "Quizzes", icon: "🧠", data: SIDEBAR_DATA.quizzes, badge: 1 },
    { key: "flashcards", label: "Flashcards", icon: "🃏", data: SIDEBAR_DATA.flashcards, badge: 0 },
    { key: "lessons", label: "Lesson Plans", icon: "📋", data: SIDEBAR_DATA.lessons, badge: 0 },
  ];

  return (
    <div className={`sidebar${collapsed ? " collapsed" : ""}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">N</div>
        {!collapsed && <span className="sidebar-brand">NeoLearn AI</span>}
        <button className="sidebar-toggle" onClick={onToggle}>
          {collapsed ? "→" : "←"}
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="sidebar-search">
            <span className="sidebar-search-icon">🔍</span>
            <input placeholder="Search everything..." />
            <span className="sidebar-search-kbd">⌘K</span>
          </div>

          <div className="sidebar-new-btn">
            <button onClick={() => onNavigate("home")}>
              <span>＋</span> New conversation
            </button>
          </div>
        </>
      )}

      <div className="sidebar-scroll">
        {sections.map((section) => (
          <div className="sidebar-section" key={section.key}>
            {!collapsed && (
              <div className="sidebar-section-header" onClick={() => toggleSection(section.key)}>
                <span>{expandedSections[section.key] ? "▾" : "▸"} {section.label}</span>
                {section.badge > 0 && <span className="sidebar-section-badge">{section.badge}</span>}
              </div>
            )}
            {collapsed && (
              <div className="sidebar-section-header" style={{ justifyContent: "center", padding: "8px 0" }}>
                {section.icon}
              </div>
            )}
            {!collapsed && expandedSections[section.key] && (
              <div className="sidebar-items">
                {section.data.map((item) => (
                  <div
                    key={item.id}
                    className={`sidebar-item${activeSidebarItem === `${section.key}-${item.id}` ? " active" : ""}`}
                    onClick={() => {
                      const viewMap = { chats: "chat", notes: "notes", quizzes: "quiz", flashcards: "chat", lessons: "lesson" };
                      onNavigate(viewMap[section.key] || "chat", `${section.key}-${item.id}`);
                    }}
                  >
                    <div className="sidebar-item-dot" style={{ backgroundColor: SUBJECTS[item.subject]?.color || "#666" }} />
                    <div className="sidebar-item-content">
                      <div className="sidebar-item-title">{item.title}</div>
                      <div className="sidebar-item-meta">
                        {item.time || item.updated || (item.score !== undefined && item.score !== null ? `Score: ${item.score}%` : `${item.questions || item.cards || ""} items`) || item.grade}
                      </div>
                    </div>
                    {item.unread && <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent)", flexShrink: 0 }} />}
                    {item.score !== undefined && item.score !== null && (
                      <span className="sidebar-item-badge" style={{ background: item.score >= 80 ? "var(--success-soft)" : "var(--warning-soft)", color: item.score >= 80 ? "var(--success)" : "var(--warning)" }}>
                        {item.score}%
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="sidebar-user">
        <div className="sidebar-avatar">S</div>
        {!collapsed && (
          <>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">Sarah Chen</div>
              <div className="sidebar-user-role">10th Grade</div>
            </div>
            <div className="sidebar-streak">🔥 12</div>
          </>
        )}
      </div>
    </div>
  );
}

// ============================================================
// HOME VIEW
// ============================================================
function HomeView({ onStartChat, selectedMode, onSelectMode }) {
  const [inputValue, setInputValue] = useState("");
  const suggestions = [
    { title: "Help me study for my calculus test", desc: "Practice derivatives & integrals" },
    { title: "Explain photosynthesis step by step", desc: "Visual breakdown with diagrams" },
    { title: "Quiz me on the French Revolution", desc: "10 questions with explanations" },
    { title: "Create study notes for cell biology", desc: "Organized by key concepts" },
  ];

  return (
    <div className="home-view">
      <div className="home-glow" />
      <div className="home-greeting">
        <span>What are we learning today?</span>
      </div>
      <p className="home-subtitle">
        Your AI study companion — ask questions, take quizzes, generate notes, and master any subject.
      </p>
      <div className="home-input-wrapper">
        <input
          className="home-input"
          placeholder="Ask anything, or pick a mode below..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && inputValue.trim() && onStartChat(inputValue, selectedMode)}
        />
        <button className="home-send-btn" onClick={() => inputValue.trim() && onStartChat(inputValue, selectedMode)}>
          ↑
        </button>
      </div>
      <div className="home-modes">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            className={`home-mode-chip${selectedMode === mode.id ? " active" : ""}`}
            onClick={() => onSelectMode(mode.id === selectedMode ? null : mode.id)}
          >
            <span>{mode.icon}</span> {mode.label}
          </button>
        ))}
      </div>
      <div className="home-suggestions">
        {suggestions.map((s, i) => (
          <div key={i} className="home-suggestion" onClick={() => onStartChat(s.title, selectedMode)}>
            <div className="home-suggestion-title">{s.title}</div>
            <div className="home-suggestion-desc">{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// QUIZ CONTENT (reusable body)
// ============================================================
function QuizContent({ onDone }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showTheory, setShowTheory] = useState(false);
  const [hints, setHints] = useState([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const q = QUIZ_DATA[currentQ];
  const letters = ["A", "B", "C", "D"];

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);
    if (idx === q.correct) {
      setScore((s) => s + 1);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1500);
    }
  };

  const nextQuestion = () => {
    if (currentQ >= QUIZ_DATA.length - 1) { setFinished(true); return; }
    setCurrentQ((c) => c + 1);
    setSelected(null); setShowExplanation(false); setShowTheory(false); setHints([]);
  };

  const addHint = () => {
    if (hints.length < q.hints.length) setHints((h) => [...h, q.hints[h.length]]);
  };

  const restart = () => {
    setCurrentQ(0); setSelected(null); setShowExplanation(false);
    setShowTheory(false); setHints([]); setScore(0); setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / QUIZ_DATA.length) * 100);
    return (
      <div className="quiz-container">
        <div className="quiz-score-card">
          <div className="quiz-score-emoji">{pct >= 80 ? "🎉" : pct >= 50 ? "💪" : "📚"}</div>
          <div className="quiz-score-value">{pct}%</div>
          <div className="quiz-score-label">Quiz Complete!</div>
          <div className="quiz-score-stats">
            <div className="quiz-score-stat">
              <div className="quiz-score-stat-value" style={{ color: "var(--success)" }}>{score}</div>
              <div className="quiz-score-stat-label">Correct</div>
            </div>
            <div className="quiz-score-stat">
              <div className="quiz-score-stat-value" style={{ color: "var(--error)" }}>{QUIZ_DATA.length - score}</div>
              <div className="quiz-score-stat-label">Incorrect</div>
            </div>
            <div className="quiz-score-stat">
              <div className="quiz-score-stat-value">{QUIZ_DATA.length}</div>
              <div className="quiz-score-stat-label">Total</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            <button className="quiz-action-btn primary" onClick={restart}>Try Again</button>
            {onDone && <button className="quiz-action-btn" onClick={onDone}>Back to Chat</button>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <Confetti active={showConfetti} />
      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: `${((currentQ + (selected !== null ? 1 : 0)) / QUIZ_DATA.length) * 100}%` }} />
      </div>
      <div className="quiz-question-num">Question {currentQ + 1} of {QUIZ_DATA.length}</div>
      <div className="quiz-question">{q.question}</div>
      <div className="quiz-options">
        {q.options.map((opt, i) => {
          let cls = "quiz-option";
          if (selected !== null) {
            if (i === q.correct) cls += " correct";
            else if (i === selected) cls += " incorrect";
            else cls += " disabled";
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)}>
              <span className="quiz-option-letter">{letters[i]}</span>
              {opt}
            </button>
          );
        })}
      </div>
      <div className="quiz-actions">
        {selected === null && (
          <button className="quiz-action-btn" onClick={addHint} disabled={hints.length >= q.hints.length}>
            💡 Hint {hints.length > 0 ? `(${hints.length}/${q.hints.length})` : ""}
          </button>
        )}
        {selected !== null && (
          <>
            <button className="quiz-action-btn" onClick={() => setShowTheory(!showTheory)}>
              📖 {showTheory ? "Hide" : "Show"} Theory
            </button>
            <button className="quiz-action-btn primary" onClick={nextQuestion}>
              {currentQ >= QUIZ_DATA.length - 1 ? "See Results" : "Next →"}
            </button>
          </>
        )}
      </div>
      {hints.map((h, i) => (
        <div key={i} className="quiz-hint">💡 Hint {i + 1}: {h}</div>
      ))}
      {showExplanation && (
        <div className="quiz-explanation">
          <div className="quiz-explanation-title">{selected === q.correct ? "✓ Correct!" : "✗ Not quite"}</div>
          {q.explanation}
          {showTheory && (
            <div className="quiz-theory">
              <div className="quiz-theory-title">📖 Deep Dive</div>
              {q.theory}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// NOTES CONTENT (reusable body)
// ============================================================
function NotesContent() {
  const [expandedBlocks, setExpandedBlocks] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});
  const [askInput, setAskInput] = useState("");
  const [aiResponses, setAiResponses] = useState([]);

  const toggleExpand = (id) => setExpandedBlocks((p) => ({ ...p, [id]: !p[id] }));
  const answerQuiz = (blockId, idx) => {
    if (quizAnswers[blockId] !== undefined) return;
    setQuizAnswers((p) => ({ ...p, [blockId]: idx }));
  };
  const askQuestion = () => {
    if (!askInput.trim()) return;
    setAiResponses((prev) => [...prev, {
      question: askInput,
      answer: "Great question! The internal energy (ΔU) represents the total kinetic and potential energy of all molecules in the system. When heat Q is added, it can either increase the internal energy or be used to do work W on the surroundings. Think of it like a bank account — deposits (heat) minus withdrawals (work) equals your balance change (internal energy). This is fundamentally why perpetual motion machines are impossible!"
    }]);
    setAskInput("");
  };

  const subj = SUBJECTS[NOTES_DATA.subject];

  return (
    <div className="notes-container">
      <div className="notes-header-area">
        <div className="notes-subject-tag" style={{ background: subj.bg, color: subj.color }}>
          {subj.icon} {subj.label}
        </div>
        <div className="notes-title">{NOTES_DATA.title}</div>
        <div className="notes-meta">
          <span>📄 3 sections</span>
          <span>⏱ 5 min read</span>
          <span>Updated today</span>
        </div>
      </div>

      {NOTES_DATA.blocks.map((block) => {
        if (block.type === "heading") return <div key={block.id} className="note-block-heading">{block.content}</div>;
        if (block.type === "text") return <p key={block.id} className="note-block note-block-text">{block.content}</p>;
        if (block.type === "callout") return <div key={block.id} className="note-block note-block-callout">{block.content}</div>;
        if (block.type === "expand") return (
          <div key={block.id} className="note-block note-block-expand" onClick={() => toggleExpand(block.id)}>
            <div className="note-block-expand-header">
              <span>{expandedBlocks[block.id] ? "▾" : "▸"}</span>
              {block.content}
            </div>
            {expandedBlocks[block.id] && <div className="note-block-expand-content">{block.expanded}</div>}
          </div>
        );
        if (block.type === "quiz") return (
          <div key={block.id} className="note-mini-quiz">
            <div className="note-mini-quiz-label">⚡ Quick Check</div>
            <div className="note-mini-quiz-q">{block.content}</div>
            <div className="note-mini-quiz-opts">
              {block.options.map((opt, i) => {
                let cls = "note-mini-quiz-opt";
                if (quizAnswers[block.id] !== undefined) {
                  cls += " answered";
                  if (i === block.correct) cls += " correct-answer";
                  else if (i === quizAnswers[block.id]) cls += " wrong-answer";
                }
                return <button key={i} className={cls} onClick={() => answerQuiz(block.id, i)}>{opt}</button>;
              })}
            </div>
          </div>
        );
        return null;
      })}

      {aiResponses.map((resp, i) => (
        <div key={i} className="note-ai-response">
          <div className="note-ai-response-header">
            <span style={{ background: "linear-gradient(135deg,#6366f1,#a78bfa)", borderRadius: "50%", width: 16, height: 16, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 8, color: "white", fontWeight: 700 }}>N</span>
            AI Response — "{resp.question}"
          </div>
          {resp.answer}
        </div>
      ))}

      <div className="note-ask-bar">
        <div className="note-ask-input-row">
          <span style={{ fontSize: 14, opacity: 0.5 }}>✨</span>
          <input
            className="note-ask-input"
            placeholder="Ask a question about these notes..."
            value={askInput}
            onChange={(e) => setAskInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askQuestion()}
          />
          <button className="note-ask-send" onClick={askQuestion}>↑</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// LESSON CONTENT (reusable body)
// ============================================================
function LessonContent() {
  const subj = SUBJECTS[LESSON_DATA.subject];
  const icons = {
    objectives: "🎯", warmup: "☀️", activity: "📐", practice: "✏️", assessment: "📊", differentiation: "🔀",
  };

  return (
    <div className="lesson-container">
      <div className="lesson-header-area">
        <div className="notes-subject-tag" style={{ background: subj.bg, color: subj.color }}>
          {subj.icon} {subj.label}
        </div>
        <div className="lesson-title">{LESSON_DATA.title}</div>
        <div className="lesson-meta-row">
          <span className="lesson-meta-tag">🎓 {LESSON_DATA.grade}</span>
          <span className="lesson-meta-tag">⏱ {LESSON_DATA.duration}</span>
          <span className="lesson-meta-tag">📅 Drag to reorder</span>
        </div>
      </div>

      {LESSON_DATA.sections.map((section) => (
        <div key={section.id} className="lesson-card">
          <div className="lesson-card-header">
            <div className="lesson-card-title">
              <span className="lesson-card-icon">{icons[section.type] || "📄"}</span>
              {section.title}
            </div>
            {section.duration && <span className="lesson-card-duration">{section.duration}</span>}
          </div>
          <div className="lesson-card-content">
            {section.items ? (
              <ul className="lesson-card-items">
                {section.items.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            ) : section.content}
          </div>
          <div className="lesson-card-actions">
            <button className="lesson-card-action">🔄 Regenerate</button>
            <button className="lesson-card-action">✏️ Edit</button>
            <button className="lesson-card-action">🤖 AI Suggest</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// STANDALONE VIEW — wraps artifact content without a chat panel
// ============================================================
function StandaloneView({ type, onBack }) {
  const titles = { quiz: "🧠 Practice Quiz", notes: "📝 Study Notes", lesson: "📋 Lesson Plan" };

  return (
    <div className="standalone-view">
      <div className="standalone-header">
        <button className="standalone-back-btn" onClick={onBack}>← Back</button>
        <div className="standalone-header-title">{titles[type]}</div>
      </div>
      <div className="artifact-body">
        {type === "quiz" && <QuizContent />}
        {type === "notes" && <NotesContent />}
        {type === "lesson" && <LessonContent />}
      </div>
    </div>
  );
}

// ============================================================
// CHAT VIEW
// ============================================================
function ChatView({ artifactType, onArtifactChange }) {
  const [messages, setMessages] = useState([
    { id: 1, role: "ai", text: "Hi Sarah! 👋 I'm ready to help you learn. What would you like to work on today?" },
  ]);
  const [input, setInput] = useState("");
  const [chatMode, setChatMode] = useState("qa");
  const [isTyping, setIsTyping] = useState(false);
  const messagesRef = useRef(null);

  const aiResponses = {
    quiz: "I've created a practice quiz for you! It covers calculus derivatives, cell biology, and Shakespeare — a nice mix across your subjects. Take your time with each question, and use the hint system if you get stuck.",
    notes: "I've generated comprehensive study notes on Thermodynamics covering all three laws. The notes include embedded quick-check questions to test your understanding as you read. You can ask me anything directly from the notes panel!",
    lesson: "Here's a complete lesson plan for 'Introduction to Fractions' for 5th grade. Each section is editable — you can regenerate any part individually or drag cards to reorder the flow. Let me know if you'd like adjustments!",
    qa: "The quadratic formula is x = (-b ± √(b² - 4ac)) / 2a. It solves any equation in the form ax² + bx + c = 0. The discriminant (b² - 4ac) tells you about the nature of roots — positive means two real roots, zero means one repeated root, and negative means complex roots. Want me to walk through an example?",
  };

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), role: "user", text: input };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const responseText = aiResponses[chatMode] || aiResponses.qa;
      const aiMsg = { id: Date.now() + 1, role: "ai", text: responseText };
      setMessages((m) => [...m, aiMsg]);
      setIsTyping(false);
      if (chatMode === "quiz") onArtifactChange("quiz");
      else if (chatMode === "notes") onArtifactChange("notes");
      else if (chatMode === "lesson") onArtifactChange("lesson");
    }, 1200);
  };

  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, isTyping]);

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-header-title">💬 New Conversation</div>
        <span className="chat-header-tag" style={{ background: "var(--accent-soft)", color: "#a5b4fc" }}>
          {MODES.find((m) => m.id === chatMode)?.icon} {MODES.find((m) => m.id === chatMode)?.label}
        </span>
      </div>

      <div className="chat-messages" ref={messagesRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-msg ${msg.role === "user" ? "user" : "ai"}`}>
            <div className={`chat-msg-avatar ${msg.role === "ai" ? "ai" : "user-av"}`}>
              {msg.role === "ai" ? "N" : "S"}
            </div>
            <div>
              <div className="chat-msg-bubble">{msg.text}</div>
              {msg.role === "ai" && (
                <div className="chat-msg-actions">
                  <button className="chat-msg-action">📋 Copy</button>
                  <button className="chat-msg-action">📝 Save to Notes</button>
                  <button className="chat-msg-action">🧠 Quiz This</button>
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="chat-msg ai">
            <div className="chat-msg-avatar ai">N</div>
            <div className="chat-msg-bubble" style={{ color: "var(--text-tertiary)" }}>
              <span style={{ animation: "fadeIn 0.5s ease infinite alternate" }}>Thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <div className="chat-mode-bar">
          {MODES.slice(0, 5).map((mode) => (
            <button
              key={mode.id}
              className={`chat-mode-pill${chatMode === mode.id ? " active" : ""}`}
              onClick={() => setChatMode(mode.id)}
            >
              {mode.icon} {mode.label}
            </button>
          ))}
        </div>
        <div className="chat-input-row">
          <input
            className="chat-input"
            placeholder={`Ask in ${MODES.find((m) => m.id === chatMode)?.label} mode...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          />
          <button className="chat-send" onClick={sendMessage}>↑</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentView, setCurrentView] = useState("home");
  const [selectedMode, setSelectedMode] = useState(null);
  const [artifactType, setArtifactType] = useState(null);
  const [activeSidebarItem, setActiveSidebarItem] = useState(null);

  const handleNavigate = (view, itemId) => {
    setActiveSidebarItem(itemId || null);

    if (view === "quiz") {
      // Open quiz standalone — no chat
      setCurrentView("standalone");
      setArtifactType("quiz");
    } else if (view === "notes") {
      // Open notes standalone — no chat
      setCurrentView("standalone");
      setArtifactType("notes");
    } else if (view === "lesson") {
      // Open lesson standalone — no chat
      setCurrentView("standalone");
      setArtifactType("lesson");
    } else if (view === "chat") {
      // Existing chat items open a fresh chat (no artifact panel)
      setCurrentView("chat");
      setArtifactType(null);
    } else {
      // home or anything else
      setCurrentView(view);
      setArtifactType(null);
    }
  };

  const handleStartChat = () => {
    setCurrentView("chat");
    setArtifactType(null);
    setActiveSidebarItem(null);
    setSelectedMode(null);
  };

  return (
    <>
      <style>{css}</style>
      <div className="app-container">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          activeView={currentView}
          onNavigate={handleNavigate}
          activeSidebarItem={activeSidebarItem}
        />

        <div className="main-content">
          {currentView === "home" && (
            <HomeView
              onStartChat={handleStartChat}
              selectedMode={selectedMode}
              onSelectMode={setSelectedMode}
            />
          )}

          {currentView === "standalone" && artifactType && (
            <StandaloneView
              type={artifactType}
              onBack={() => { setCurrentView("home"); setArtifactType(null); setActiveSidebarItem(null); }}
            />
          )}

          {currentView === "chat" && (
            <div className="chat-view">
              <ChatView
                artifactType={artifactType}
                onArtifactChange={setArtifactType}
              />

              {artifactType && (
                <div className="artifact-panel">
                  <div className="artifact-header">
                    <div className="artifact-header-title">
                      {artifactType === "quiz" && "🧠 Practice Quiz"}
                      {artifactType === "notes" && "📝 Study Notes"}
                      {artifactType === "lesson" && "📋 Lesson Plan"}
                    </div>
                    <div className="tab-bar" style={{ padding: 0, border: "none", background: "none", gap: 2 }}>
                      {["quiz", "notes", "lesson"].map((t) => (
                        <button
                          key={t}
                          className={`tab-item${artifactType === t ? " active" : ""}`}
                          onClick={() => setArtifactType(t)}
                          style={{ padding: "4px 10px", fontSize: 12 }}
                        >
                          {t === "quiz" ? "🧠" : t === "notes" ? "📝" : "📋"}
                        </button>
                      ))}
                    </div>
                    <button className="artifact-close" onClick={() => setArtifactType(null)}>✕</button>
                  </div>
                  <div className="artifact-body">
                    {artifactType === "quiz" && <QuizContent onDone={() => setArtifactType(null)} />}
                    {artifactType === "notes" && <NotesContent />}
                    {artifactType === "lesson" && <LessonContent />}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}x
# CLAUDE.md — NeoLearn AI EdTech Platform

> **Product Specification & Architecture Document**
> Version: 2.0.0 | Last Updated: 2026-03-17
> Owner: Product Team | Status: Frontend Complete — Backend Integration Pending

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [User Personas & Roles](#2-user-personas--roles)
3. [Information Architecture](#3-information-architecture)
4. [Feature Specifications](#4-feature-specifications)
5. [User Flows](#5-user-flows)
6. [Wireframe Descriptions](#6-wireframe-descriptions)
7. [System Architecture](#7-system-architecture)
8. [API Design](#8-api-design)
9. [Database Schema](#9-database-schema)
10. [AI/LLM Integration](#10-aillm-integration)
11. [Frontend Architecture](#11-frontend-architecture)
12. [Design System](#12-design-system)
13. [Real-time & WebSocket Layer](#13-real-time--websocket-layer)
14. [Authentication & Authorization](#14-authentication--authorization)
15. [Analytics & Telemetry](#15-analytics--telemetry)
16. [Performance & Scalability](#16-performance--scalability)
17. [Testing Strategy](#17-testing-strategy)
18. [Deployment & Infrastructure](#18-deployment--infrastructure)
19. [Conventions & Code Standards](#19-conventions--code-standards)
20. [Glossary](#20-glossary)

---

## 1. Product Overview

### 1.1 Vision

NeoLearn AI is an AI-powered educational platform that serves as a personalized study companion. It combines conversational AI with structured learning tools — quizzes, study notes, flashcards, lesson plans, and exam preparation — into a unified experience where students and educators interact with content through natural conversation and rich interactive artifacts.

### 1.2 Problem Statement

Students lack a unified tool that adapts to their learning style and covers the full study lifecycle: asking questions, generating study materials, self-testing, reviewing notes, and tracking progress. Existing tools are fragmented — ChatGPT for Q&A, Quizlet for flashcards, Notion for notes — with no cross-tool intelligence.

### 1.3 Core Value Proposition

- **Conversational learning**: Ask any question in natural language, get pedagogically-sound responses
- **Multi-modal study tools**: Quiz, Notes, Flashcards, Lesson Plans, and Research generated from conversation context
- **Artifact system**: AI-generated interactive content panels that live alongside chat
- **Subject-aware**: Content is categorized and color-coded by subject (Math, Science, English, History, and extensible)
- **Progress tracking**: Streaks, scores, mastery metrics, and learning analytics

### 1.4 Target Users

| User Type | Description | Primary Use |
|-----------|-------------|-------------|
| Students (K-12) | Primary users, ages 10-18 | Self-study, homework help, exam prep |
| College Students | Higher education | Deep research, complex Q&A |
| Educators | Teachers, tutors | Lesson planning, quiz creation, differentiated materials |
| Parents | Learning facilitators | Monitoring progress, curating content |

### 1.5 Supported Subjects

Subjects are extensible. Initial launch subjects:

| Subject | Color Code | Background | Icon | Label |
|---------|-----------|------------|------|-------|
| Math | `#3b82f6` | `#1e3a5f` | ∑ | Math |
| Science | `#22c55e` | `#1a3a2a` | 🔬 | Science |
| English | `#a78bfa` | `#2d2545` | ✎ | English |
| History | `#f59e0b` | `#3a2f1a` | 📜 | History |

---

## 2. User Personas & Roles

### 2.1 Student (Primary Persona)

**Sarah Chen** — 10th Grader
- Uses the platform daily for homework help and exam prep
- Switches between subjects frequently in a single session
- Values streak tracking and gamification (current streak: 12 days)
- Prefers quick answers via Q&A mode, uses Quiz mode before tests
- Needs study notes auto-generated from chat conversations

### 2.2 Educator (Secondary Persona)

**Mr. Rodriguez** — 5th Grade Math Teacher
- Creates lesson plans with Learning Objectives, Warm-up, Main Activity, Practice, Assessment, and Differentiation sections
- Needs ability to regenerate, edit, and reorder individual lesson sections
- Uses AI suggestions to improve lesson quality
- Exports lesson plans for sharing with colleagues

### 2.3 Role-Based Access Control (RBAC)

| Role | Permissions |
|------|------------|
| `student` | Create/view own chats, quizzes, notes, flashcards. View assigned lesson content. Track own progress. |
| `educator` | All student permissions + create lesson plans, create quizzes for students, view student analytics, manage classroom. |
| `parent` | View linked student progress, receive reports, manage content restrictions. |
| `admin` | Full platform access, user management, content moderation, system configuration. |

---

## 3. Information Architecture

### 3.1 Navigation Structure

```
NeoLearn AI
├── Sidebar (persistent, collapsible)
│   ├── Logo + Brand
│   ├── Search (⌘K global search)
│   ├── New Conversation button
│   ├── Chats section (collapsible)
│   │   └── Chat items (subject dot, title, time, unread badge)
│   ├── Notes section (collapsible)
│   │   └── Note items (subject dot, title, page count, updated)
│   ├── Quizzes section (collapsible)
│   │   └── Quiz items (subject dot, title, score badge, question count)
│   ├── Flashcards section (collapsible)
│   │   └── Flashcard items (subject dot, title, card count, mastered)
│   ├── Lesson Plans section (collapsible)
│   │   └── Lesson items (subject dot, title, grade, duration)
│   └── User Profile footer (avatar, name, grade, streak)
│
├── Main Content Area
│   ├── Home View (default landing)
│   │   ├── Greeting headline
│   │   ├── Subtitle
│   │   ├── Primary input field
│   │   ├── Mode selector chips (Q&A, Quiz, Notes, Flashcards, Lesson Plan, Research, Prep Helper)
│   │   └── Suggestion cards (2×2 grid)
│   │
│   ├── Chat View (split panel)
│   │   ├── Chat Panel (left)
│   │   │   ├── Chat header (title, mode badge)
│   │   │   ├── Message thread (AI + User messages with avatars)
│   │   │   ├── Mode switcher bar
│   │   │   └── Input area (textarea + send button)
│   │   └── Artifact Panel (right, conditional)
│   │       ├── Artifact header (title, tab switcher, close button)
│   │       └── Artifact body (Quiz | Notes | Lesson content)
│   │
│   └── Standalone View (full-width artifact)
│       ├── Back button + title header
│       └── Full artifact body (Quiz | Notes | Lesson)
```

### 3.2 View States

| State | Trigger | Layout |
|-------|---------|--------|
| `home` | App launch, "New conversation" click, Back from standalone | Full-width home view |
| `chat` | User sends first message from home | Split or full-width chat panel |
| `chat+artifact` | AI generates artifact content in chat mode | 50/50 split: chat left, artifact right |
| `standalone` | Sidebar click on quiz/note/lesson item | Full-width artifact without chat |

---

## 4. Feature Specifications

### 4.1 Conversation Modes

Each mode changes the system prompt sent to the AI and determines the output format.

| Mode ID | Icon | Label | Description | Output Type |
|---------|------|-------|-------------|-------------|
| `qa` | 💬 | Q&A | General question answering | Text response in chat |
| `quiz` | 🧠 | Quiz Me | Generate interactive quizzes | Quiz artifact panel |
| `notes` | 📝 | Notes | Generate structured study notes | Notes artifact panel |
| `flashcards` | 🃏 | Flashcards | Create spaced-repetition flashcard decks | Flashcard artifact panel |
| `lesson` | 📋 | Lesson Plan | Generate complete lesson plans | Lesson plan artifact panel |
| `research` | 🔍 | Research | Deep-dive research with citations | Extended text + sources |
| `prep` | 🎯 | Prep Helper | Exam preparation strategies | Structured prep plan |

### 4.2 Quiz System

**Quiz Flow:**
1. User selects Quiz mode and provides a topic/subject
2. AI generates a set of multiple-choice questions with: question text, 4 options (A-D), correct answer index, progressive hints (up to 3), explanation text, and deep-dive theory text
3. User progresses through questions sequentially
4. Progress bar updates in real-time
5. On correct answer: confetti animation fires, progress increments
6. On incorrect answer: correct answer highlighted, explanation shown
7. After answering: "Show Theory" toggle available for deeper learning
8. After final question: Score card with percentage, correct/incorrect/total breakdown
9. Option to retry or return to chat

**Quiz Question Schema:**
```
{
  id: number,
  question: string,
  options: string[4],
  correct: number (0-3),
  hints: string[] (1-3 items, progressive difficulty),
  explanation: string,
  theory: string
}
```

**Quiz States per Question:**
- `unanswered`: All options clickable, hint button available
- `answered_correct`: Correct option green, others disabled, confetti, explanation shown
- `answered_incorrect`: Selected option red, correct option green, others disabled, explanation shown
- `showing_theory`: Explanation + theory section visible

**Gamification:**
- Confetti animation: 40 particles, 7 colors, 1.5s duration, randomized positions/delays/sizes/shapes
- Score thresholds: ≥80% = 🎉, ≥50% = 💪, <50% = 📚

### 4.3 Study Notes System

**Notes Structure (Block-based):**

| Block Type | Description | Interactivity |
|------------|-------------|---------------|
| `heading` | Section heading | Static |
| `text` | Body paragraph | Static |
| `callout` | Highlighted info box with left border accent | Static |
| `expand` | Collapsible section | Click to toggle expanded content |
| `quiz` | Embedded mini-quiz within notes | Click option to answer, shows correct/incorrect |

**Notes Features:**
- Subject tag with color coding
- Title, section count, read time, update timestamp
- Block-based content rendering
- Inline mini-quizzes for self-assessment
- "Ask a question about these notes" sticky input bar at bottom
- AI response cards inline within notes when user asks a follow-up question

**Notes Block Schema:**
```
{
  id: number,
  type: "heading" | "text" | "callout" | "expand" | "quiz",
  content: string,
  // Type-specific fields:
  emoji?: string,           // callout
  expanded?: string,        // expand
  options?: string[],       // quiz
  correct?: number          // quiz
}
```

### 4.4 Lesson Plan System

**Lesson Plan Structure:**
- Header: title, subject tag, grade level, duration, reorder instruction
- Sections rendered as draggable cards

**Section Types:**

| Section Type | Icon | Fields | Description |
|-------------|------|--------|-------------|
| `objectives` | 🎯 | items[] | Learning objectives checklist |
| `warmup` | ☀️ | duration, content | Opening activity |
| `activity` | 📐 | duration, content | Main teaching activity |
| `practice` | ✏️ | duration, content | Guided student practice |
| `assessment` | 📊 | duration, content | Exit ticket / assessment |
| `differentiation` | 🔀 | content | Tiered instruction notes |

**Card Actions (per section):**
- 🔄 Regenerate — AI regenerates the section content
- ✏️ Edit — Opens inline editor
- 🤖 AI Suggest — AI proposes improvements

**Lesson Section Schema:**
```
{
  id: number,
  type: string,
  title: string,
  duration?: string,
  content?: string,
  items?: string[]
}
```

### 4.5 Flashcard System

**Implemented Features:**
- 3D flip card with `perspective: 800px`, `rotateY(180deg)` transition (0.6s cubic-bezier)
- Front/back card faces with question/answer labels
- "Show Answer" button reveals back, then "I knew it" (mastered) / "Still learning" buttons
- Mastery tracking per card with colored dot indicators (mastered/reviewing/remaining)
- Progress bar with shimmer animation
- Session complete screen with SVG mastery ring (gradient stroke), animated percentage counter
- Score emoji thresholds (🎉 ≥80%, 💪 ≥50%, 📚 <50%)
- XP integration: +12 XP per mastered card, +20 XP per session complete
- Daily goal increment and streak check on session end
- Mock data with 5 science flashcards (production: API-backed)

**Flashcard Schema:**
```
{
  id: number,
  front: string,
  back: string,
  mastered: boolean
}
```

### 4.6 Chat System

**Message Types:**
- `user`: Right-aligned, accent-colored bubble, user avatar
- `ai`: Left-aligned, tertiary background bubble, AI avatar with gradient

**AI Message Actions:**
- 📋 Copy — Copy response text to clipboard
- 📝 Save to Notes — Append AI response to a notes document
- 🧠 Quiz This — Generate a quiz from the response content

**Chat Input Features:**
- Mode switcher bar (top 5 modes as pills)
- Auto-expanding textarea (min 42px, max 120px)
- Send button (accent color)
- Enter to send, Shift+Enter for newline
- Typing indicator ("Thinking..." with fade animation)

**Chat Header:**
- Conversation title
- Current mode badge (icon + label)

### 4.7 Sidebar

**Behavior:**
- Default width: 272px
- Collapsed width: 60px
- Toggle via ← / → button
- Collapsed state shows only section icons, no text

**Sections (all collapsible):**
- Chats (default expanded, badge for unread count)
- Notes (default expanded)
- Quizzes (default expanded, badge for incomplete quizzes)
- Flashcards (default collapsed)
- Lesson Plans (default collapsed)

**Sidebar Item Schema:**
```
{
  id: number,
  title: string,
  subject: string,
  // Type-specific:
  time?: string,        // chats
  unread?: boolean,     // chats
  pages?: number,       // notes
  updated?: string,     // notes
  score?: number|null,  // quizzes (null = not taken)
  questions?: number,   // quizzes
  cards?: number,       // flashcards
  mastered?: number,    // flashcards
  grade?: string,       // lessons
  duration?: string     // lessons
}
```

**User Profile Footer:**
- Avatar with gradient background and initial
- Name and grade level
- Streak counter with fire emoji

### 4.8 Search (Global)

- Keyboard shortcut: ⌘K (Cmd+K)
- Searches across: chats, notes, quizzes, flashcards, lesson plans
- Located in sidebar below brand header
- Input with search icon and keyboard shortcut hint

### 4.9 Gamification System

**XP & Levels:**
All activities earn XP. Level N requires N × 100 XP to advance (e.g., Level 1→2 = 100 XP, Level 2→3 = 200 XP).

| Activity | XP Reward |
|----------|-----------|
| Quiz correct answer | 10 |
| Quiz complete | 25 |
| Quiz perfect score | 50 |
| Notes inline quiz correct | 8 |
| Flashcard mastered | 12 |
| Flashcard session complete | 20 |
| Chat message sent | 2 |
| Streak maintained | 15 |
| Daily goal complete | 30 |

XP gain shows as a floating "+N XP" gradient toast (1.6s animation). Level-up triggers a full-screen modal with confetti + star animation (3.5s auto-dismiss).

**Streak System:**
- Tracks consecutive days of activity via `lastActiveDate` comparison
- Streak celebration overlay fires on first activity of the day (if streak > 1): confetti + "X Day Streak!" gradient text
- Milestone messages at 7, 14, 30, 50, 100 days
- At-risk state: pulsing orange border on StreakBadge when user hasn't been active today
- Sidebar footer shows animated fire emoji + streak count

**Daily Goals:**
- Target: 3 activities per day (quizzes, flashcard sessions, notes reads)
- Visual: 3 circle indicators on HomeView (filled/unfilled)
- Completing the daily goal awards 30 bonus XP
- History tracked for last 30 days (powers weekly chart on dashboard)

**Achievement System (13 badges across 5 categories):**

| Category | Achievement | Condition |
|----------|-------------|-----------|
| Streak | Getting Started 🔥 | 3-day streak |
| Streak | Week Warrior 🔥 | 7-day streak |
| Streak | Monthly Master 💎 | 30-day streak |
| Quiz | First Quiz 🧠 | Complete 1 quiz |
| Quiz | Perfect Score ⭐ | 100% on any quiz |
| Quiz | Quiz Champion 🏆 | Complete 10 quizzes |
| Notes | Bookworm 📚 | Read 5 note sets |
| Notes | Active Reader ✨ | Answer all inline quizzes in a note |
| Mastery | Card Collector 🃏 | Master entire flashcard deck |
| Mastery | Rising Scholar 📈 | Earn 500 XP |
| Mastery | Knowledge Seeker 🎓 | Earn 2000 XP |
| Exploration | Explorer 🗺️ | Try all 7 conversation modes |
| Exploration | Renaissance 🌟 | Study all 4 subjects |

Unlock notification: slide-in card from top-right with golden glow animation (4s auto-dismiss).

**Adaptive Difficulty:**
- Per-subject performance tracking (correct/attempted ratio)
- Auto-recommended difficulty: ≥80% accuracy → advanced, ≥50% → intermediate, <50% → beginner
- Difficulty context passed to AI API in `sendMessageToApi()` for content generation
- Updated after each quiz completion

**Persistence:** All gamification state persisted to localStorage via Zustand `persist` middleware (key: `neolearn-gamification`).

### 4.10 Onboarding Flow

4-step wizard shown on first visit (gated by `hasCompletedOnboarding` flag):

1. **Welcome** — NeoLearn logo + tagline
2. **Subjects** — Select favorite subjects from 4 color-coded cards (Math, Science, English, History)
3. **Modes** — Tour of all 7 conversation modes with icons and descriptions
4. **Goals** — Preview of streaks, XP, and achievements system

Progress dots at top. "Get Started!" on final step calls `completeOnboarding()`. Selected subjects are recorded via `recordSubjectStudied()`.

### 4.11 Progress Dashboard

Full-page view accessible via "📊 Progress Dashboard" button in sidebar.

**Layout (scrollable):**
- **Stats Row** (4-card grid): Current Streak (+ longest), Level & XP (+ total), Quizzes Completed (+ perfect scores), Notes Read
- **Weekly Activity Chart**: CSS-only bar chart, last 7 days from `dailyGoalHistory`, accent gradient bars, glow on target-complete bars
- **Subject Mastery** (2-col grid): 4 cards with SVG progress rings (80px, per-subject gradient colors), accuracy percentage, correct/attempted stats
- **Achievement Grid** (auto-fill, min 140px): All 13 achievements, locked (grayscale + opacity 0.4) vs unlocked (full color + unlock date)

---

## 5. User Flows

### 5.1 New Student Session

```
[App Load] → Home View
    ↓
Student types question OR clicks suggestion card
    ↓
System creates new conversation → Chat View
    ↓
AI responds with text (Q&A mode)
    ↓
Student switches mode to "Quiz Me" → mode pill activates
    ↓
Student sends topic → AI generates quiz
    ↓
Artifact panel slides in (right side) with Quiz content
    ↓
Student takes quiz → answers questions → sees score
    ↓
Student clicks "Back to Chat" → artifact panel closes
```

### 5.2 Sidebar Navigation Flow

```
Student clicks "Thermodynamics Laws" in Notes section
    ↓
Standalone View opens (full-width, no chat panel)
    ↓
Student reads notes, expands sections, answers inline quizzes
    ↓
Student types question in "Ask about notes" bar
    ↓
AI response appears inline within notes
    ↓
Student clicks "← Back" → returns to Home View
```

### 5.3 Quiz Taking Flow

```
[Quiz loads] → Question 1 displayed
    ↓
[Optional] Student clicks "💡 Hint" → hint 1/3 appears
    ↓
Student clicks option
    ├── Correct → confetti fires, option turns green, explanation shows
    └── Incorrect → selected turns red, correct turns green, explanation shows
    ↓
[Optional] Student clicks "📖 Show Theory" → deep dive content appears
    ↓
Student clicks "Next →" → Question 2
    ↓
... repeat for all questions ...
    ↓
Student clicks "See Results" → Score Card
    ├── "Try Again" → restart quiz from Q1
    └── "Back to Chat" → close artifact panel
```

### 5.4 Lesson Plan Creation Flow (Educator)

```
Educator selects "Lesson Plan" mode → types topic + grade
    ↓
AI generates complete lesson plan with all 6 section types
    ↓
Lesson plan renders as ordered cards in artifact panel
    ↓
Educator reviews each section:
    ├── Clicks "🔄 Regenerate" → AI regenerates that section only
    ├── Clicks "✏️ Edit" → inline editing mode
    └── Clicks "🤖 AI Suggest" → AI proposes improvements
    ↓
Educator drags cards to reorder sections
    ↓
Educator saves/exports lesson plan
```

### 5.5 Notes Generation Flow

```
Student selects "Notes" mode → types topic
    ↓
AI generates block-based notes (headings, text, callouts, quizzes, expandables)
    ↓
Notes render in artifact panel with subject tag
    ↓
Student interacts:
    ├── Expands collapsed sections
    ├── Answers inline mini-quizzes
    └── Types follow-up question in sticky bar
    ↓
AI response appears inline in notes view
```

### 5.6 Cross-Feature Flow (Chat → Quiz → Notes)

```
Student asks "Explain derivatives" in Q&A mode
    ↓
AI responds with explanation
    ↓
Student clicks "🧠 Quiz This" on AI message
    ↓
System switches to Quiz mode → generates quiz from explanation
    ↓
Quiz artifact panel opens
    ↓
After quiz, student clicks "📝 Save to Notes" on original explanation
    ↓
Notes created from chat content, visible in sidebar
```

---

## 6. Wireframe Descriptions

### 6.1 Home View

```
┌──────────────────────────────────────────────────────────────┐
│ [Sidebar]  │              MAIN CONTENT AREA                  │
│            │                                                  │
│ NeoLearn   │     ○ (radial glow, decorative)                 │
│            │                                                  │
│ [Search]   │        What are we learning today?               │
│            │     Your AI study companion — ask questions...    │
│ [+ New]    │                                                  │
│            │  ┌──────────────────────────────────────────┐    │
│ ▾ Chats    │  │  Ask anything, or pick a mode below...   [↑]│    │
│   · Quad.. │  └──────────────────────────────────────────┘    │
│   · Photo..│                                                  │
│   · Essay..│   [💬 Q&A] [🧠 Quiz] [📝 Notes] [🃏 Flash.]    │
│            │   [📋 Lesson] [🔍 Research] [🎯 Prep]           │
│ ▾ Notes    │                                                  │
│   · Therm..│  ┌─────────────────┐ ┌─────────────────┐       │
│   · Alge.. │  │ Help me study   │ │ Explain photo-  │       │
│            │  │ for calculus    │ │ synthesis        │       │
│ ▾ Quizzes  │  └─────────────────┘ └─────────────────┘       │
│   · Calc.. │  ┌─────────────────┐ ┌─────────────────┐       │
│            │  │ Quiz me on the  │ │ Create study     │       │
│ ► Flashc.. │  │ French Revolut. │ │ notes for bio    │       │
│ ► Lessons  │  └─────────────────┘ └─────────────────┘       │
│            │                                                  │
│ [S] Sarah  │                                                  │
│ 10th 🔥12  │                                                  │
└──────────────────────────────────────────────────────────────┘
```

### 6.2 Chat View with Artifact Panel

```
┌────────────────────────────────────────────────────────────────┐
│[Sidebar]│    CHAT PANEL           │    ARTIFACT PANEL          │
│         │ ┌─────────────────────┐ │ ┌────────────────────────┐ │
│         │ │💬 New Conversation  │ │ │🧠 Practice Quiz [🧠📝📋]│ │
│         │ │         [🧠 Quiz Me]│ │ │                    [✕] │ │
│         │ └─────────────────────┘ │ ├────────────────────────┤ │
│         │                         │ │ ████████░░░░ 67%       │ │
│         │  [N] Hi Sarah! I'm     │ │                        │ │
│         │      ready to help...   │ │ QUESTION 2 OF 3        │ │
│         │  [📋 Copy][📝 Save]    │ │ Which organelle is     │ │
│         │  [🧠 Quiz]             │ │ responsible for ATP?   │ │
│         │                         │ │                        │ │
│         │          [S] Help me   │ │ [A] Nucleus            │ │
│         │              with calc │ │ [B] Mitochondria  ✓    │ │
│         │                         │ │ [C] Endoplasmic R.    │ │
│         │  [N] I've created a    │ │ [D] Golgi Apparatus    │ │
│         │      practice quiz!     │ │                        │ │
│         │                         │ │ [📖 Show Theory][Next→]│ │
│         │  ● Thinking...         │ │                        │ │
│         │                         │ │ ┌──────────────────┐  │ │
│         │ ─────────────────────── │ │ │ ✓ Correct!       │  │ │
│         │ [💬][🧠][📝][🃏][📋]  │ │ │ Mitochondria are │  │ │
│         │ ┌───────────────┐ [↑]  │ │ │ the powerhouses..│  │ │
│         │ │ Ask in Quiz.. │      │ │ └──────────────────┘  │ │
│         │ └───────────────┘      │ │                        │ │
└────────────────────────────────────────────────────────────────┘
```

### 6.3 Standalone Notes View

```
┌────────────────────────────────────────────────────────────┐
│[Sidebar]│              STANDALONE VIEW                     │
│         │ ┌──────────────────────────────────────────────┐ │
│         │ │ [← Back]     📝 Study Notes                  │ │
│         │ └──────────────────────────────────────────────┘ │
│         │                                                  │
│         │  [🔬 Science]                                    │
│         │  Thermodynamics — Laws & Principles              │
│         │  📄 3 sections  ⏱ 5 min read  Updated today     │
│         │  ─────────────────────────────────────           │
│         │                                                  │
│         │  First Law of Thermodynamics                     │
│         │                                                  │
│         │  Energy cannot be created or destroyed...        │
│         │                                                  │
│         │  ┌─────────────────────────────────────┐        │
│         │  │ 💡 Key Formula: ΔU = Q - W ...      │        │
│         │  └─────────────────────────────────────┘        │
│         │                                                  │
│         │  Second Law of Thermodynamics                    │
│         │  ...                                             │
│         │                                                  │
│         │  ┌ ⚡ QUICK CHECK ─────────────────────┐        │
│         │  │ What happens to entropy?             │        │
│         │  │ [Decreases] [Same] [Increases✓] [..] │        │
│         │  └─────────────────────────────────────┘        │
│         │                                                  │
│         │  ▸ Want to know more about absolute zero?        │
│         │                                                  │
│         │  ┌──────────────────────────────────┐           │
│         │  │ ✨ Ask a question about notes... [↑]│           │
│         │  └──────────────────────────────────┘           │
└────────────────────────────────────────────────────────────┘
```

### 6.4 Quiz Score Card

```
┌─────────────────────────────┐
│                             │
│            🎉               │
│                             │
│           85%               │
│       Quiz Complete!        │
│                             │
│   ✓ 2        ✗ 1       3   │
│  Correct  Incorrect  Total  │
│                             │
│  [Try Again] [Back to Chat] │
│                             │
└─────────────────────────────┘
```

---

## 7. System Architecture

### 7.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │  React SPA   │  │  Mobile App  │  │  Progressive Web App │  │
│  │  (Next.js)   │  │  (React Nat.)│  │  (Service Worker)    │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬───────────┘  │
└─────────┼──────────────────┼────────────────────┼───────────────┘
          │                  │                    │
          ▼                  ▼                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY (Kong / AWS API Gateway)       │
│  Rate Limiting · Auth · Request Routing · CORS · Logging        │
└──────────────────────────────┬──────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          ▼                    ▼                    ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────────┐
│  CHAT SERVICE   │ │ CONTENT SERVICE │ │  AI ORCHESTRATION   │
│  (Node.js)      │ │  (Node.js)     │ │  SERVICE (Python)   │
│                 │ │                 │ │                     │
│ - Conversations │ │ - Notes CRUD   │ │ - Prompt routing    │
│ - Messages      │ │ - Quiz CRUD    │ │ - Context assembly  │
│ - Mode mgmt     │ │ - Lesson CRUD  │ │ - Response parsing  │
│ - History       │ │ - Flashcards   │ │ - Streaming         │
│                 │ │ - Search index │ │ - Tool orchestration│
└────────┬────────┘ └────────┬────────┘ └──────────┬──────────┘
         │                   │                      │
         ▼                   ▼                      ▼
┌─────────────────────────────────────┐  ┌────────────────────┐
│          DATA LAYER                 │  │  LLM PROVIDERS     │
│  ┌──────────┐  ┌──────────────────┐ │  │  ┌──────────────┐  │
│  │PostgreSQL│  │  Redis           │ │  │  │ Anthropic API │  │
│  │(Primary) │  │  (Cache/Session/ │ │  │  │ (Claude)     │  │
│  │          │  │   Realtime)      │ │  │  └──────────────┘  │
│  └──────────┘  └──────────────────┘ │  │  ┌──────────────┐  │
│  ┌──────────┐  ┌──────────────────┐ │  │  │ OpenAI API   │  │
│  │   S3     │  │  Elasticsearch   │ │  │  │ (Fallback)   │  │
│  │ (Files)  │  │  (Full-text)     │ │  │  └──────────────┘  │
│  └──────────┘  └──────────────────┘ │  └────────────────────┘
└─────────────────────────────────────┘
```

### 7.2 Service Responsibilities

| Service | Tech Stack | Responsibility |
|---------|-----------|----------------|
| **Chat Service** | Node.js + Express/Fastify | Manages conversations, messages, mode state, WebSocket connections for real-time typing indicators |
| **Content Service** | Node.js + Express/Fastify | CRUD for all content types (notes, quizzes, flashcards, lesson plans), content versioning, search indexing |
| **AI Orchestration** | Python + FastAPI | Prompt engineering, mode-specific system prompts, response parsing into structured content, streaming relay, context window management |
| **API Gateway** | Kong / AWS API Gateway | Auth verification, rate limiting, request routing, CORS, logging |
| **User Service** | Node.js | Authentication, profiles, preferences, RBAC, streak tracking |
| **Analytics Service** | Python | Event ingestion, learning analytics, progress metrics, recommendations |

### 7.3 Tech Stack Recommendation

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | Next.js 14+ (App Router) | SSR for SEO, React Server Components for performance, built-in API routes |
| State Management | Zustand or Jotai | Lightweight, minimal boilerplate, works well with React 18+ |
| Styling | CSS Modules + CSS Variables | Dark theme, design system tokens, avoids runtime CSS-in-JS overhead |
| Backend | Node.js (Fastify) + Python (FastAPI) | Node for CRUD services, Python for AI orchestration and ML pipeline |
| Database | PostgreSQL 16+ | JSONB for flexible content schemas, full-text search, strong indexing |
| Cache | Redis 7+ | Session storage, WebSocket pub/sub, rate limiting, hot content cache |
| Search | Elasticsearch (or Meilisearch) | Global search across all content types |
| File Storage | AWS S3 / Cloudflare R2 | User uploads, exported documents, media |
| Queue | BullMQ (Redis-backed) | Async job processing for AI generation, exports, analytics |
| Real-time | WebSocket (Socket.IO or native ws) | Typing indicators, streaming AI responses, live collaboration |
| AI | Anthropic Claude API (primary) | High-quality educational content generation |
| Auth | Clerk / Auth.js / Supabase Auth | Social login, magic links, JWT tokens |
| Deployment | Vercel (frontend) + AWS ECS / Fly.io (backend) | Edge deployment for frontend, containerized backend |
| Monitoring | Datadog / Sentry | APM, error tracking, log aggregation |

---

## 8. API Design

### 8.1 API Conventions

- **Base URL**: `https://api.neolearn.ai/v1`
- **Format**: JSON (request and response)
- **Auth**: Bearer token in `Authorization` header
- **Pagination**: Cursor-based (`?cursor=xxx&limit=20`)
- **Errors**: RFC 7807 Problem Details format
- **Versioning**: URL path (`/v1/`)
- **Rate Limiting**: 100 req/min (student), 500 req/min (educator)

### 8.2 Endpoints

#### Conversations

```
POST   /v1/conversations                    Create new conversation
GET    /v1/conversations                    List user's conversations (paginated)
GET    /v1/conversations/:id                Get conversation with messages
DELETE /v1/conversations/:id                Delete conversation
PATCH  /v1/conversations/:id                Update conversation (title, subject)

POST   /v1/conversations/:id/messages       Send message (triggers AI response)
GET    /v1/conversations/:id/messages       Get messages (paginated, cursor-based)
```

**POST /v1/conversations/:id/messages** (primary interaction endpoint)

Request:
```json
{
  "content": "Explain the derivative of 3x² + 2x - 5",
  "mode": "quiz",
  "subject": "math",
  "context": {
    "gradeLevel": "10th",
    "difficulty": "intermediate"
  }
}
```

Response (streamed via SSE):
```json
{
  "id": "msg_abc123",
  "role": "assistant",
  "content": "I've created a practice quiz for you!...",
  "artifact": {
    "type": "quiz",
    "id": "quiz_xyz789",
    "data": {
      "questions": [...]
    }
  },
  "metadata": {
    "mode": "quiz",
    "subject": "math",
    "tokensUsed": 1247,
    "model": "claude-sonnet-4-20250514"
  }
}
```

#### Quizzes

```
POST   /v1/quizzes                          Create quiz
GET    /v1/quizzes                          List user's quizzes
GET    /v1/quizzes/:id                      Get quiz with questions
PATCH  /v1/quizzes/:id                      Update quiz metadata
DELETE /v1/quizzes/:id                      Delete quiz

POST   /v1/quizzes/:id/attempts             Start quiz attempt
PATCH  /v1/quizzes/:id/attempts/:attemptId  Submit answer / complete attempt
GET    /v1/quizzes/:id/attempts             Get attempt history
```

**POST /v1/quizzes/:id/attempts/:attemptId** (submit answer)

Request:
```json
{
  "questionId": 2,
  "selectedOption": 1,
  "hintsUsed": 1,
  "timeSpentMs": 23400
}
```

Response:
```json
{
  "correct": true,
  "explanation": "Mitochondria are the powerhouses...",
  "theory": "Mitochondria perform cellular respiration...",
  "progressPercent": 67,
  "streak": 2
}
```

#### Notes

```
POST   /v1/notes                            Create/generate notes
GET    /v1/notes                            List user's notes
GET    /v1/notes/:id                        Get note with blocks
PATCH  /v1/notes/:id                        Update note
DELETE /v1/notes/:id                        Delete note
POST   /v1/notes/:id/blocks                 Add block to note
PATCH  /v1/notes/:id/blocks/:blockId        Edit block
DELETE /v1/notes/:id/blocks/:blockId        Delete block
POST   /v1/notes/:id/ask                    Ask AI about note content
```

#### Lesson Plans

```
POST   /v1/lessons                          Create/generate lesson plan
GET    /v1/lessons                          List lesson plans
GET    /v1/lessons/:id                      Get lesson plan with sections
PATCH  /v1/lessons/:id                      Update lesson plan
DELETE /v1/lessons/:id                      Delete lesson plan
PATCH  /v1/lessons/:id/sections/:sectionId  Edit section
POST   /v1/lessons/:id/sections/:sectionId/regenerate  AI regenerate section
POST   /v1/lessons/:id/sections/reorder     Reorder sections
```

#### Flashcards

```
POST   /v1/decks                            Create flashcard deck
GET    /v1/decks                            List user's decks
GET    /v1/decks/:id                        Get deck with cards
POST   /v1/decks/:id/cards                  Add card
PATCH  /v1/decks/:id/cards/:cardId          Update card (content or mastery)
DELETE /v1/decks/:id/cards/:cardId          Delete card
POST   /v1/decks/:id/study-session          Start study session
PATCH  /v1/decks/:id/study-session/:sessionId  Record card review result
```

#### Users & Progress

```
GET    /v1/users/me                         Get current user profile
PATCH  /v1/users/me                         Update profile/preferences
GET    /v1/users/me/stats                   Get learning statistics
GET    /v1/users/me/streak                  Get streak data
GET    /v1/users/me/activity                Get activity timeline
```

#### Search

```
GET    /v1/search?q=thermodynamics&type=all  Global search across all content
```

Query params: `q` (query string), `type` (all|chats|notes|quizzes|flashcards|lessons), `subject`, `limit`, `cursor`

### 8.3 WebSocket Events

```
// Client → Server
ws.send({ type: "typing_start", conversationId: "..." })
ws.send({ type: "typing_stop", conversationId: "..." })

// Server → Client (streaming AI response)
ws.on("ai_token", { conversationId, token, done })
ws.on("ai_artifact", { conversationId, artifactType, artifactData })
ws.on("typing_indicator", { conversationId, userId })
```

---

## 9. Database Schema

### 9.1 Entity Relationship Overview

```
users ─────────────── conversations ─── messages
  │                        │
  ├── user_preferences     ├── artifacts (polymorphic)
  ├── user_streaks         │     ├── quizzes ── quiz_questions
  │                        │     ├── notes ── note_blocks
  │                        │     ├── flashcard_decks ── flashcards
  │                        │     └── lesson_plans ── lesson_sections
  │                        │
  ├── quiz_attempts ───────┘
  │     └── quiz_attempt_answers
  │
  └── study_sessions
        └── session_reviews
```

### 9.2 Table Definitions

#### users

```sql
CREATE TABLE users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) UNIQUE NOT NULL,
  display_name    VARCHAR(100) NOT NULL,
  avatar_url      TEXT,
  role            VARCHAR(20) NOT NULL DEFAULT 'student'
                  CHECK (role IN ('student', 'educator', 'parent', 'admin')),
  grade_level     VARCHAR(20),
  school_id       UUID REFERENCES schools(id),
  streak_current  INTEGER DEFAULT 0,
  streak_longest  INTEGER DEFAULT 0,
  streak_last_date DATE,
  preferences     JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### conversations

```sql
CREATE TABLE conversations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           VARCHAR(255),
  subject         VARCHAR(50),
  current_mode    VARCHAR(20) DEFAULT 'qa'
                  CHECK (current_mode IN ('qa','quiz','notes','flashcards','lesson','research','prep')),
  is_archived     BOOLEAN DEFAULT false,
  message_count   INTEGER DEFAULT 0,
  last_message_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversations_user ON conversations(user_id, updated_at DESC);
CREATE INDEX idx_conversations_subject ON conversations(subject);
```

#### messages

```sql
CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role            VARCHAR(10) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content         TEXT NOT NULL,
  mode            VARCHAR(20),
  artifact_id     UUID,
  artifact_type   VARCHAR(20),
  metadata        JSONB DEFAULT '{}',
  tokens_used     INTEGER,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at ASC);
CREATE INDEX idx_messages_artifact ON messages(artifact_id) WHERE artifact_id IS NOT NULL;
```

#### quizzes

```sql
CREATE TABLE quizzes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id),
  title           VARCHAR(255) NOT NULL,
  subject         VARCHAR(50),
  question_count  INTEGER NOT NULL DEFAULT 0,
  best_score      DECIMAL(5,2),
  attempt_count   INTEGER DEFAULT 0,
  difficulty      VARCHAR(20) DEFAULT 'intermediate',
  tags            TEXT[],
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_quizzes_user ON quizzes(user_id, updated_at DESC);
```

#### quiz_questions

```sql
CREATE TABLE quiz_questions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id         UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text   TEXT NOT NULL,
  options         JSONB NOT NULL,          -- ["option A", "option B", ...]
  correct_index   SMALLINT NOT NULL,
  hints           JSONB DEFAULT '[]',      -- ["hint 1", "hint 2", ...]
  explanation     TEXT,
  theory          TEXT,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_quiz_questions_quiz ON quiz_questions(quiz_id, sort_order);
```

#### quiz_attempts

```sql
CREATE TABLE quiz_attempts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id         UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id),
  score           DECIMAL(5,2),
  correct_count   INTEGER DEFAULT 0,
  total_questions INTEGER NOT NULL,
  completed       BOOLEAN DEFAULT false,
  started_at      TIMESTAMPTZ DEFAULT NOW(),
  completed_at    TIMESTAMPTZ
);

CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id, started_at DESC);
```

#### quiz_attempt_answers

```sql
CREATE TABLE quiz_attempt_answers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id      UUID NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  question_id     UUID NOT NULL REFERENCES quiz_questions(id),
  selected_index  SMALLINT NOT NULL,
  is_correct      BOOLEAN NOT NULL,
  hints_used      SMALLINT DEFAULT 0,
  time_spent_ms   INTEGER,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

#### notes

```sql
CREATE TABLE notes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id),
  title           VARCHAR(255) NOT NULL,
  subject         VARCHAR(50),
  block_count     INTEGER DEFAULT 0,
  read_time_min   SMALLINT,
  tags            TEXT[],
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notes_user ON notes(user_id, updated_at DESC);
```

#### note_blocks

```sql
CREATE TABLE note_blocks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id         UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  block_type      VARCHAR(20) NOT NULL
                  CHECK (block_type IN ('heading','text','callout','expand','quiz')),
  content         TEXT NOT NULL,
  block_data      JSONB DEFAULT '{}',
  -- For quiz blocks: { options: [...], correct: 0 }
  -- For expand blocks: { expanded_content: "..." }
  -- For callout blocks: { emoji: "💡" }
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_note_blocks_note ON note_blocks(note_id, sort_order);
```

#### flashcard_decks

```sql
CREATE TABLE flashcard_decks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id),
  title           VARCHAR(255) NOT NULL,
  subject         VARCHAR(50),
  card_count      INTEGER DEFAULT 0,
  mastered_count  INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

#### flashcards

```sql
CREATE TABLE flashcards (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id         UUID NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  front_content   TEXT NOT NULL,
  back_content    TEXT NOT NULL,
  is_mastered     BOOLEAN DEFAULT false,
  ease_factor     DECIMAL(4,2) DEFAULT 2.50,
  interval_days   INTEGER DEFAULT 0,
  next_review_at  TIMESTAMPTZ,
  review_count    INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

#### lesson_plans

```sql
CREATE TABLE lesson_plans (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id),
  title           VARCHAR(255) NOT NULL,
  subject         VARCHAR(50),
  grade_level     VARCHAR(20),
  duration_min    SMALLINT,
  section_count   INTEGER DEFAULT 0,
  is_published    BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

#### lesson_sections

```sql
CREATE TABLE lesson_sections (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id       UUID NOT NULL REFERENCES lesson_plans(id) ON DELETE CASCADE,
  section_type    VARCHAR(20) NOT NULL
                  CHECK (section_type IN ('objectives','warmup','activity','practice','assessment','differentiation')),
  title           VARCHAR(255) NOT NULL,
  content         TEXT,
  items           JSONB,                   -- For objectives: ["item1", "item2"]
  duration_min    SMALLINT,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lesson_sections_lesson ON lesson_sections(lesson_id, sort_order);
```

### 9.3 Data Migration Strategy

- Use a migration tool: Prisma Migrate, Knex.js migrations, or golang-migrate
- All migrations are version-controlled and idempotent
- Seed data includes: default subjects, sample quiz/notes/lesson for onboarding
- JSONB fields allow schema flexibility for content blocks without frequent migrations

---

## 10. AI/LLM Integration

### 10.1 AI Orchestration Architecture

```
User Message
    ↓
[Mode Router] → Selects system prompt template based on mode
    ↓
[Context Assembler] → Builds context from:
    - Conversation history (last N messages)
    - User preferences (grade level, difficulty)
    - Subject metadata
    - Relevant notes/quiz content (RAG if applicable)
    ↓
[LLM Call] → Anthropic Claude API (streaming)
    ↓
[Response Parser] → Parses structured output into:
    - Chat text response
    - Artifact data (quiz questions, note blocks, lesson sections)
    ↓
[Persistence] → Saves message + artifact to database
    ↓
[Stream to Client] → SSE/WebSocket to frontend
```

### 10.2 System Prompts per Mode

Each mode uses a specialized system prompt that instructs the model on output format.

**Q&A Mode:**
```
You are NeoLearn AI, an expert educational tutor. The student is in {grade_level}
studying {subject}. Respond with clear, pedagogically sound explanations.
Use analogies, examples, and step-by-step breakdowns.
Adapt difficulty to the student's level.
```

**Quiz Mode:**
```
You are NeoLearn AI quiz generator. Generate exactly {count} multiple-choice questions
about the given topic for a {grade_level} student.

Output JSON:
{
  "questions": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correct": 0,
      "hints": ["hint1", "hint2", "hint3"],
      "explanation": "...",
      "theory": "..."
    }
  ]
}

Ensure questions progress in difficulty.
Include 2-3 hints per question that guide without revealing the answer.
Theory section should provide deeper conceptual understanding.
```

**Notes Mode:**
```
Generate structured study notes as a JSON array of blocks.
Block types: heading, text, callout, expand, quiz.

Output JSON:
{
  "title": "...",
  "blocks": [
    { "type": "heading", "content": "Section Title" },
    { "type": "text", "content": "Body text..." },
    { "type": "callout", "content": "Key insight...", "emoji": "💡" },
    { "type": "expand", "content": "Click to learn more", "expanded": "Detailed content..." },
    { "type": "quiz", "content": "Quick check question?", "options": [...], "correct": 0 }
  ]
}

Include at least one quiz block per major section for active recall.
Use callouts for formulas, key definitions, and important concepts.
```

**Lesson Plan Mode:**
```
Generate a complete lesson plan for {grade_level} on {topic}.

Output JSON:
{
  "title": "...",
  "grade": "...",
  "duration": "...",
  "sections": [
    { "type": "objectives", "title": "Learning Objectives", "items": [...] },
    { "type": "warmup", "title": "Warm-up Activity", "duration": "5 min", "content": "..." },
    { "type": "activity", "title": "Main Activity", "duration": "20 min", "content": "..." },
    { "type": "practice", "title": "Guided Practice", "duration": "10 min", "content": "..." },
    { "type": "assessment", "title": "Exit Ticket", "duration": "5 min", "content": "..." },
    { "type": "differentiation", "title": "Differentiation", "content": "Below/On/Above level..." }
  ]
}

Align with Common Core / state standards where applicable.
Include specific activities, not generic instructions.
```

### 10.3 Model Configuration

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Model | `claude-sonnet-4-20250514` | Balance of quality and speed for interactive use |
| Max tokens | 4096 (Q&A), 8192 (Quiz/Notes/Lesson) | Artifacts need more output space |
| Temperature | 0.7 (Q&A), 0.4 (Quiz), 0.6 (Notes/Lesson) | Lower temp for factual quiz content |
| Streaming | Enabled for all modes | Real-time typing effect |
| System prompt caching | Enabled | Reduces latency for repeated mode prompts |

### 10.4 Error Handling & Fallbacks

| Error | Handling |
|-------|----------|
| Rate limit (429) | Exponential backoff with jitter, queue request |
| Timeout | Retry once with reduced max_tokens |
| Invalid JSON output | Retry with stricter prompt, fallback to text mode |
| Model overloaded | Queue with estimated wait time shown to user |
| Content filter | Return friendly message, log for review |

---

## 11. Frontend Architecture

### 11.1 Component Tree

```
<App>
├── <OnboardingFlow> (conditional: !hasCompletedOnboarding)
│   └── 4-step wizard (Welcome → Subjects → Modes → Goals)
│
├── <AppShell> (when onboarded)
│   ├── <Sidebar>
│   │   ├── Header (logo, brand, toggle)
│   │   ├── Search (⌘K)
│   │   ├── New Conversation button
│   │   ├── Progress Dashboard button
│   │   ├── Collapsible sections (×5) with keyboard nav
│   │   │   └── SidebarItems (subject dot, title, meta, badge)
│   │   └── User footer (avatar, name, level badge, XP bar, StreakBadge)
│   │
│   ├── <HomeView>
│   │   ├── Personalized greeting (time-of-day + name)
│   │   ├── Dynamic subtitle (streak-aware)
│   │   ├── Daily Goal widget (3 circle indicators)
│   │   ├── Social proof ("2,847 students studying now")
│   │   ├── Input + send button
│   │   ├── Mode chips (7 modes)
│   │   └── Dynamic suggestion cards (context-aware)
│   │
│   ├── <ChatView>
│   │   ├── <ChatPanel>
│   │   │   ├── ChatHeader (title + mode badge)
│   │   │   ├── ChatMessages (user/AI bubbles + streaming)
│   │   │   ├── TypingIndicator (bouncing dots)
│   │   │   └── ChatInputArea (mode bar + input + send)
│   │   └── <ArtifactPanel> (conditional, slide-in)
│   │       ├── ArtifactHeader (title, tabs, close)
│   │       └── ArtifactBody (QuizContent | NotesContent | LessonContent | FlashcardContent)
│   │
│   ├── <StandaloneView> (full-width artifact)
│   │
│   ├── <ProgressDashboard>
│   │   ├── Stats row (streak, XP, quizzes, notes)
│   │   ├── Weekly activity chart (CSS bar chart)
│   │   ├── Subject mastery rings (SVG, per-subject)
│   │   └── Achievement grid (13 badges)
│   │
│   └── Gamification Overlays
│       ├── <Toast> (success/error/info)
│       ├── <XPToast> ("+N XP" floating badge)
│       ├── <StreakCelebration> (confetti + streak count)
│       ├── <LevelUpModal> (confetti + star + level text)
│       └── <AchievementUnlock> (slide-in card)
```

### 11.2 State Management

The frontend uses **4 Zustand stores**, two of which persist to localStorage:

**appStore** (navigation + UI state):
```typescript
interface AppState {
  currentView: 'home' | 'chat' | 'standalone' | 'dashboard';
  artifactType: 'quiz' | 'notes' | 'lesson' | 'flashcards' | null;
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  selectedMode: ModeId | null;
  activeSidebarItem: string | null;
  toasts: ToastItem[];
  navigate: (view: string, itemId?: string) => void;
  // ... toggleSidebar, setSelectedMode, addToast, etc.
}
```

**chatStore** (messages + AI streaming):
```typescript
interface ChatState {
  messages: ChatMessage[];
  chatMode: ModeId;
  isTyping: boolean;
  streamingText: string;
  activeConversationId: string | null;
  sendMessageToApi: (content: string, mode: ModeId) => Promise<void>;
  // Passes adaptive difficulty context to AI API
}
```

**contentStore** (persisted: quizAttemptHistory only):
```typescript
interface ContentState {
  chats: SidebarChat[]; notes: SidebarNote[]; quizzes: SidebarQuiz[];
  flashcards: SidebarFlashcard[]; lessons: SidebarLesson[];
  activeQuiz: QuizQuestion[] | null;
  activeQuizMeta: { id: string; subject: string } | null;
  activeNotes: NotesData | null;
  activeLesson: LessonData | null;
  quizAttemptHistory: QuizAttempt[];  // persisted
  recordQuizAttempt: (quizId: string, score: number, total: number) => void;
  fetchSidebarData: () => Promise<void>;
  // ... fetch/set actions for each content type
}
```

**gamificationStore** (fully persisted to localStorage):
```typescript
interface GamificationState {
  streak: { current: number; longest: number; lastActiveDate: string | null; todayActive: boolean; streakAtRisk: boolean };
  xp: { totalXP: number; level: number; xpToNextLevel: number; currentLevelXP: number };
  dailyGoal: { date: string; target: number; completed: number; activities: Activity[] };
  dailyGoalHistory: { date: string; completed: number; target: number }[];
  unlockedAchievements: { id: string; unlockedAt: string }[];
  hasCompletedOnboarding: boolean;
  difficultyProfile: { subjectScores: Record<string, { totalCorrect: number; totalAttempted: number }>; recommended: Difficulty };
  stats: { quizzesCompleted: number; perfectScores: number; notesRead: number; decksFullyMastered: number; modesUsed: string[]; subjectsStudied: string[] };
  // UI animation flags: showStreakAnimation, showXPGain, showLevelUp, showAchievementUnlock
  // Actions: checkAndUpdateStreak, awardXP, incrementDailyGoal, checkAchievements,
  //          recordQuizComplete, recordNoteRead, recordDeckMastered, recordModeUsed,
  //          recordSubjectStudied, completeOnboarding, updateDifficultyProfile, getRecommendedDifficulty
}
```

### 11.3 Key Frontend Patterns

**Streaming AI responses:** Use `fetch` with `ReadableStream` or `EventSource` for SSE. Update message content token-by-token for typing effect.

**Artifact panel animation:** Slide-in from right with opacity fade (`translateX(20px)` → `translateX(0)`, 300ms ease).

**Optimistic updates:** Chat messages appear instantly in UI; server confirmation updates message ID.

**Code splitting:** Lazy-load artifact components (`QuizContent`, `NotesContent`, `LessonContent`) since they're conditionally rendered.

**Keyboard shortcuts:**
- `⌘K` → Focus global search
- `Enter` → Send message
- `Shift+Enter` → Newline in chat input
- `Esc` → Close artifact panel

---

## 12. Design System

### 12.1 Color Tokens

```css
/* Background hierarchy */
--bg-primary:    #0c0c0f   /* App background */
--bg-secondary:  #141418   /* Sidebar, headers */
--bg-tertiary:   #1c1c22   /* Input fields, cards */
--bg-elevated:   #222228   /* Elevated elements */
--bg-hover:      #2a2a32   /* Hover states */

/* Border hierarchy */
--border:        #2a2a32   /* Primary borders */
--border-subtle: #1e1e25   /* Subtle dividers */

/* Text hierarchy */
--text-primary:   #e8e8ed   /* Main text */
--text-secondary: #8b8b9e   /* Supporting text */
--text-tertiary:  #7a7a8e   /* Muted text, labels (WCAG AA compliant) */

/* Semantic colors */
--accent:       #6366f1   /* Primary action, brand */
--accent-soft:  rgba(99,102,241,0.12)
--accent-glow:  rgba(99,102,241,0.25)
--accent-hover: #5558e6   /* Accent hover state */
--accent-light: #a5b4fc   /* Light accent for active states */
--accent-border: rgba(99,102,241,0.2)  /* Subtle accent borders */
--success:      #22c55e   /* Correct, positive */
--success-soft: rgba(34,197,94,0.12)
--warning:      #f59e0b   /* Hints, streaks */
--warning-soft: rgba(245,158,11,0.12)
--warning-border: rgba(245,158,11,0.2)  /* Streak at-risk borders */
--error:        #ef4444   /* Incorrect, destructive */
--error-soft:   rgba(239,68,68,0.12)
```

### 12.2 Typography

```css
--font: 'DM Sans', -apple-system, sans-serif;
--mono: 'JetBrains Mono', monospace;
```

| Use | Font | Size | Weight |
|-----|------|------|--------|
| Home greeting | DM Sans | 40px | 700 |
| Notes title | DM Sans | 26px | 700 |
| Lesson title | DM Sans | 24px | 700 |
| Quiz question | DM Sans | 18px | 600 |
| Section heading | DM Sans | 18px | 600 |
| Body text | DM Sans | 14px | 400 |
| Chat message | DM Sans | 14px | 400 |
| Sidebar item | DM Sans | 13px | 450 |
| Labels/meta | DM Sans | 12px | 500 |
| Badges/kbd | JetBrains Mono | 10-12px | 500 |

### 12.3 Spacing & Radius

```css
--radius:    12px   /* Standard cards, inputs */
--radius-sm:  8px   /* Small elements, buttons */
--radius-lg: 16px   /* Large inputs, home input */

/* Spacing scale: 4, 6, 8, 10, 12, 14, 16, 20, 24, 36, 40 */
```

### 12.4 Animations

```css
--transition: 0.2s cubic-bezier(0.4, 0, 0.2, 1);
```

| Animation | Duration | Easing | Trigger |
|-----------|----------|--------|---------|
| Message appear | 300ms | ease | New chat message |
| Artifact slide-in | 300ms | ease | Artifact panel opens |
| Fade in | 300ms | ease | Explanation, hint, AI response |
| Score card | 500ms | ease | Quiz completion |
| Confetti fall | 1500ms | ease-out | Correct answer |
| Hover transitions | 200ms | cubic-bezier(0.4,0,0.2,1) | All interactive elements |
| Ripple | 400ms | ease-out | Button/option click |
| Shimmer trail | 2000ms | ease-in-out infinite | Progress bar fill |
| Correct bounce | 500ms | ease | Quiz correct answer (option letter) |
| Incorrect shake | 400ms | ease | Quiz wrong answer (option letter) |
| XP float | 1600ms | ease | XP awarded (float up + fade) |
| Streak celebration | 2500ms | cubic-bezier(0.34,1.56,0.64,1) | Daily streak extended |
| Level up | 3500ms | cubic-bezier(0.34,1.56,0.64,1) | Level threshold crossed |
| Achievement slide-in | 500ms | cubic-bezier(0.34,1.56,0.64,1) | Achievement unlocked |
| At-risk pulse | 2000ms | ease-in-out infinite | Streak at risk |
| Fire flicker | 1500ms | ease-in-out infinite | Streak badge emoji |

### 12.5 Sidebar Specs

| Property | Expanded | Collapsed |
|----------|----------|-----------|
| Width | 272px | 60px |
| Header height | 60px | 60px |
| Section header padding | 6px 16px | 8px 0 (centered icon) |
| Item padding | 7px 16px | — |
| Active indicator | 3px left accent bar | — |

---

## 13. Real-time & WebSocket Layer

### 13.1 Connection Management

- Establish WebSocket on app load (authenticated)
- Heartbeat every 30s
- Auto-reconnect with exponential backoff (1s, 2s, 4s, 8s, max 30s)
- Graceful degradation to polling if WebSocket fails

### 13.2 Event Schema

```typescript
// Streaming AI response
interface AITokenEvent {
  type: 'ai_token';
  conversationId: string;
  messageId: string;
  token: string;
  done: boolean;
}

// Artifact generation complete
interface ArtifactReadyEvent {
  type: 'artifact_ready';
  conversationId: string;
  artifactType: 'quiz' | 'notes' | 'lesson' | 'flashcards';
  artifactId: string;
  data: object; // Full artifact data
}

// Typing indicator
interface TypingEvent {
  type: 'typing';
  conversationId: string;
  isTyping: boolean;
}

// Streak update
interface StreakEvent {
  type: 'streak_update';
  currentStreak: number;
  longestStreak: number;
}
```

---

## 14. Authentication & Authorization

### 14.1 Auth Flow

```
[Sign Up / Sign In]
    ↓
[Auth Provider] (Clerk / Auth.js)
    ├── Email + Password
    ├── Google OAuth
    ├── Apple OAuth
    └── Magic Link
    ↓
[JWT issued] → stored in httpOnly cookie
    ↓
[API requests] → Bearer token in Authorization header
    ↓
[API Gateway] → validates JWT, extracts userId + role
    ↓
[Service] → applies RBAC per endpoint
```

### 14.2 Permission Matrix

| Resource | student | educator | parent | admin |
|----------|---------|----------|--------|-------|
| Own conversations | CRUD | CRUD | Read | CRUD |
| Own quizzes | CRUD | CRUD | Read | CRUD |
| Own notes | CRUD | CRUD | Read | CRUD |
| Lesson plans | Read | CRUD | — | CRUD |
| Student analytics | Own only | Own students | Linked students | All |
| User management | — | — | — | CRUD |
| Content moderation | — | — | — | CRUD |

---

## 15. Analytics & Telemetry

### 15.1 Learning Analytics Events

```typescript
// Track these events for learning analytics
interface AnalyticsEvents {
  'quiz.started': { quizId, subject, questionCount };
  'quiz.answer': { quizId, questionId, correct, hintsUsed, timeMs };
  'quiz.completed': { quizId, score, correctCount, totalQuestions };
  'notes.viewed': { noteId, subject, timeSpentMs };
  'notes.quiz_answered': { noteId, blockId, correct };
  'notes.question_asked': { noteId, question };
  'lesson.viewed': { lessonId, subject };
  'lesson.section_regenerated': { lessonId, sectionId, sectionType };
  'flashcard.reviewed': { deckId, cardId, correct, responseTimeMs };
  'chat.message_sent': { conversationId, mode, subject };
  'chat.mode_switched': { from, to };
  'session.started': {};
  'session.ended': { durationMs };
  'streak.maintained': { currentStreak };
}
```

### 15.2 Dashboard Metrics

| Metric | Description | Granularity |
|--------|-------------|-------------|
| DAU / MAU | Active users | Daily / Monthly |
| Avg. session duration | Time spent per session | Daily |
| Messages per session | Chat engagement | Daily |
| Quiz completion rate | Started vs. completed | Weekly |
| Quiz avg. score | By subject, difficulty | Weekly |
| Notes generated | Count of AI-generated notes | Weekly |
| Streak distribution | Users by streak length | Daily |
| Mode popularity | Usage by mode type | Weekly |
| Subject distribution | Activity by subject | Weekly |
| Hint usage rate | Hints used vs. available | Per quiz |

---

## 16. Performance & Scalability

### 16.1 Performance Targets

| Metric | Target |
|--------|--------|
| First Contentful Paint | < 1.2s |
| Time to Interactive | < 2.5s |
| AI first token latency | < 800ms |
| AI full response (Q&A) | < 3s |
| AI artifact generation | < 8s |
| WebSocket reconnect | < 2s |
| API response (CRUD) | < 200ms (p95) |
| Global search | < 500ms |

### 16.2 Caching Strategy

| Data | Cache | TTL | Invalidation |
|------|-------|-----|-------------|
| User profile | Redis | 15 min | On update |
| Conversation list | Redis | 5 min | On new message |
| Quiz content | Redis | 24h | On edit |
| Notes content | Redis | 24h | On edit |
| AI system prompts | In-memory | Indefinite | On deploy |
| Search index | Elasticsearch | Real-time | On content change |
| Static assets | CDN | 1 year | Cache busting via hash |

### 16.3 Scaling Considerations

- **Horizontal scaling**: All services stateless, scale via container replicas
- **Database**: Read replicas for analytics queries, connection pooling via PgBouncer
- **AI requests**: Queue-based with BullMQ, priority lanes (interactive > batch)
- **WebSocket**: Redis pub/sub for multi-instance WebSocket coordination
- **CDN**: Static assets, fonts, and images served from edge (Cloudflare/CloudFront)

---

## 17. Testing Strategy

### 17.1 Test Pyramid

| Layer | Tool | Coverage Target | Scope |
|-------|------|----------------|-------|
| Unit | Jest / Vitest | 80% | Components, utilities, state logic |
| Integration | Testing Library | 70% | Component interactions, API calls |
| E2E | Playwright | Critical paths | Full user flows (quiz taking, chat, notes) |
| Visual | Chromatic / Percy | Key screens | Regression on UI changes |
| Load | k6 | API endpoints | Concurrent users, AI response under load |
| AI Output | Custom harness | N/A | Quiz quality, notes structure, safety |

### 17.2 Critical E2E Test Scenarios

1. **New user onboarding**: Sign up → Home view → first question → AI response
2. **Quiz full flow**: Select quiz mode → generate quiz → answer all → score card → retry
3. **Notes generation**: Select notes mode → generate → expand section → answer inline quiz → ask follow-up
4. **Lesson plan creation**: Educator creates plan → regenerate section → reorder → save
5. **Sidebar navigation**: Click sidebar items → correct view loads → back navigation works
6. **Sidebar collapse/expand**: Toggle → UI adjusts → content still accessible
7. **Cross-mode switching**: Start in Q&A → switch to Quiz → artifact panel appears
8. **Streaming AI response**: Send message → typing indicator → streamed response → complete

### 17.3 AI Output Testing

- Validate quiz JSON schema (correct number of options, valid correct index, hints array)
- Validate notes block types (only allowed types, required fields present)
- Validate lesson plan structure (all required section types present)
- Content safety: Run moderation pipeline on AI outputs
- Factual accuracy: Spot-check quiz answers with ground truth dataset

---

## 18. Deployment & Infrastructure

### 18.1 Environment Strategy

| Environment | Purpose | URL |
|-------------|---------|-----|
| Local | Development | `localhost:3000` |
| Preview | PR previews | `pr-{id}.preview.neolearn.ai` |
| Staging | Pre-production testing | `staging.neolearn.ai` |
| Production | Live users | `neolearn.ai` |

### 18.2 CI/CD Pipeline

```
[Git Push] → [GitHub Actions]
    ├── Lint (ESLint, Prettier)
    ├── Type Check (TypeScript)
    ├── Unit Tests (Vitest)
    ├── Build (Next.js)
    ├── E2E Tests (Playwright, against preview)
    ├── Security Scan (Snyk / npm audit)
    └── Deploy
        ├── Preview → Vercel Preview
        ├── main → Staging (auto)
        └── Release tag → Production (manual approval)
```

### 18.3 Infrastructure Diagram

```
┌──────────────────────────────────────────────────────┐
│                   Cloudflare CDN                     │
│           (Static assets, DDoS protection)           │
└──────────────────────┬───────────────────────────────┘
                       │
┌──────────────────────┼───────────────────────────────┐
│  Vercel              │                               │
│  ┌───────────────────┴────────────────────────┐      │
│  │  Next.js App (Edge + Serverless Functions) │      │
│  └────────────────────────────────────────────┘      │
└──────────────────────┬───────────────────────────────┘
                       │
┌──────────────────────┼───────────────────────────────┐
│  AWS / Fly.io        │                               │
│  ┌──────┐  ┌────────┐  ┌──────────┐  ┌───────────┐  │
│  │Chat  │  │Content │  │AI Orch.  │  │Analytics  │  │
│  │Svc   │  │Svc     │  │Svc       │  │Svc        │  │
│  └──┬───┘  └───┬────┘  └────┬─────┘  └─────┬─────┘  │
│     │          │             │              │        │
│  ┌──┴──────────┴─────────────┴──────────────┴────┐   │
│  │  PostgreSQL (Primary + Read Replica)           │   │
│  │  Redis Cluster                                 │   │
│  │  Elasticsearch                                 │   │
│  │  S3 Bucket                                     │   │
│  └────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

---

## 19. Conventions & Code Standards

### 19.1 File & Folder Structure (Frontend)

```
src/
├── app/                        # Next.js App Router pages
│   ├── layout.tsx
│   └── page.tsx                # Renders AppShell
├── components/
│   ├── AppShell.tsx            # Root shell: onboarding gate, view router, overlays
│   ├── StandaloneView.tsx      # Full-width artifact view
│   ├── sidebar/
│   │   └── Sidebar.tsx         # Collapsible nav, search, sections, user footer
│   ├── chat/
│   │   ├── ChatPanel.tsx       # Messages, input, mode bar, streaming
│   │   └── ChatView.tsx        # Split layout: chat + artifact panel
│   ├── artifacts/
│   │   ├── QuizContent.tsx     # Quiz with XP, hints, history, skeleton, ARIA
│   │   ├── NotesContent.tsx    # Block-based notes with inline quizzes
│   │   ├── LessonContent.tsx   # Draggable lesson sections with actions
│   │   └── FlashcardContent.tsx # 3D flip cards, mastery ring, XP
│   ├── home/
│   │   └── HomeView.tsx        # Greeting, daily goal, dynamic suggestions
│   ├── dashboard/
│   │   └── ProgressDashboard.tsx # Stats, weekly chart, mastery rings, achievements
│   ├── onboarding/
│   │   └── OnboardingFlow.tsx  # 4-step first-visit wizard
│   └── ui/
│       ├── Confetti.tsx        # Particle animation (40 particles, 7 colors)
│       ├── Skeleton.tsx        # Loading shimmer placeholder
│       ├── Toast.tsx           # Success/error/info notifications
│       ├── StreakBadge.tsx      # Animated fire + streak count
│       ├── XPToast.tsx         # Floating "+N XP" badge
│       ├── StreakCelebration.tsx # Full-screen streak overlay
│       ├── LevelUpModal.tsx    # Level-up celebration with confetti
│       └── AchievementUnlock.tsx # Achievement unlock slide-in card
├── stores/
│   ├── appStore.ts             # Navigation, sidebar, toasts
│   ├── chatStore.ts            # Messages, streaming, AI API (with difficulty context)
│   ├── contentStore.ts         # Content CRUD, quiz attempt history (persisted)
│   └── gamificationStore.ts    # XP, streaks, achievements, daily goals (persisted)
├── hooks/
│   └── useKeyboardShortcuts.ts # ⌘K search, Esc close
├── lib/
│   ├── api.ts                  # HTTP + SSE streaming client
│   ├── achievements.ts         # 13 achievement definitions
│   ├── constants.ts            # SUBJECTS, MODES, LESSON_SECTION_ICONS
│   ├── types.ts                # TypeScript interfaces (QuizAttempt, ViewState, etc.)
│   └── utils.ts                # Helpers
└── styles/
    ├── globals.css             # Keyframes, focus, reduced motion, ripple
    └── tokens.css              # Design system CSS variables
```

### 19.2 Backend Structure (per service)

```
src/
├── routes/                 # Express/Fastify route handlers
├── controllers/            # Business logic
├── services/               # Domain services
├── models/                 # Database models
├── middleware/              # Auth, validation, error handling
├── lib/                    # Shared utilities
│   ├── ai/                 # AI orchestration (Python service)
│   │   ├── prompts/        # System prompt templates
│   │   ├── parsers/        # Response parsers per mode
│   │   └── context.py      # Context assembly
│   └── queue/              # BullMQ job processors
├── config/                 # Environment config
├── migrations/             # Database migrations
└── __tests__/
```

### 19.3 Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| React components | PascalCase | `QuizContent.tsx` |
| Hooks | camelCase with `use` prefix | `useStreamingResponse.ts` |
| Store files | camelCase with `Store` suffix | `chatStore.ts` |
| API routes | kebab-case | `/v1/lesson-plans` |
| DB tables | snake_case, plural | `quiz_questions` |
| DB columns | snake_case | `created_at` |
| CSS variables | kebab-case with `--` prefix | `--bg-primary` |
| Event names | dot-separated | `quiz.completed` |
| Environment vars | SCREAMING_SNAKE_CASE | `ANTHROPIC_API_KEY` |

### 19.4 Git Conventions

- Branch names: `feat/quiz-hints`, `fix/sidebar-collapse`, `chore/update-deps`
- Commit messages: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`)
- PRs require: 1 approval, passing CI, no linting errors
- Main branch is protected, deploy via release tags

### 19.5 Environment Variables

```env
# App
NODE_ENV=production
APP_URL=https://neolearn.ai
API_URL=https://api.neolearn.ai

# Database
DATABASE_URL=postgresql://user:pass@host:5432/neolearn
REDIS_URL=redis://host:6379

# AI
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-20250514
AI_MAX_TOKENS_QA=4096
AI_MAX_TOKENS_ARTIFACT=8192
AI_TEMPERATURE_QA=0.7
AI_TEMPERATURE_QUIZ=0.4

# Auth
AUTH_SECRET=...
CLERK_SECRET_KEY=...

# Storage
S3_BUCKET=neolearn-assets
S3_REGION=us-east-1

# Search
ELASTICSEARCH_URL=http://host:9200

# Monitoring
SENTRY_DSN=...
DATADOG_API_KEY=...
```

---

## 20. Glossary

| Term | Definition |
|------|-----------|
| **Artifact** | A structured interactive content panel (quiz, notes, lesson plan) generated by AI and displayed alongside chat |
| **Block** | A single unit of content within notes (heading, text, callout, expand, quiz) |
| **Mode** | The current interaction mode that determines AI behavior (Q&A, Quiz, Notes, etc.) |
| **Standalone View** | Full-width artifact view without accompanying chat panel |
| **Split View** | Chat panel (left) + artifact panel (right) layout |
| **Streak** | Consecutive days of platform usage, displayed as a counter with fire emoji |
| **Subject** | Academic discipline (Math, Science, English, History) with associated color scheme |
| **System Prompt** | Instructions sent to the LLM to control output format and behavior per mode |
| **SSE** | Server-Sent Events, used for streaming AI responses to the client |
| **Mastery** | Flashcard metric indicating a card has been successfully recalled multiple times |
| **DXA** | Document unit used in OOXML (1440 DXA = 1 inch), relevant for any export features |

---

## Appendix A: Implementation Reference

The frontend is a full Next.js 16 application (`frontend/`) implementing all core features:
- All view states (home, chat, standalone, chat+artifact, dashboard)
- Quiz taking with XP awards, hints, explanations, theory, confetti, scoring, and attempt history
- Study notes with block types, expandables, inline quizzes, and AI Q&A
- Lesson plan with section cards and action buttons
- Flashcards with 3D flip animation, mastery tracking, and XP integration
- Sidebar with collapsible sections, keyboard navigation, XP bar, and streak badge
- Chat with mode switching, artifact generation, and adaptive difficulty context
- Gamification layer: XP, levels, streaks, daily goals, 13 achievements
- Progress dashboard with stats, weekly chart, subject mastery rings, achievement grid
- 4-step onboarding flow for first-time users
- Dark theme design system with all CSS tokens and micro-interaction animations
- Accessibility: ARIA roles, keyboard navigation, reduced motion, WCAG AA contrast

The original prototype (`mockup.jsx`) served as design reference. The `frontend/` app uses mock data with localStorage persistence. Production requires backend API integration (see Phase 7 in Appendix B).

---

## Appendix B: Phase Roadmap

| Phase | Scope | Status |
|-------|-------|--------|
| **Phase 1: MVP** | Chat (Q&A mode), Sidebar, Home view | ✅ Frontend complete |
| **Phase 2: Quizzes** | Quiz generation, taking, scoring, attempt history | ✅ Frontend complete |
| **Phase 3: Notes** | Notes generation, block rendering, inline Q&A | ✅ Frontend complete |
| **Phase 4: Lesson Plans** | Lesson generation, section editing, reordering | ✅ Frontend complete |
| **Phase 5: Flashcards** | 3D flip cards, mastery tracking, study sessions | ✅ Frontend complete |
| **Phase 6: Gamification** | XP, streaks, achievements, daily goals, dashboard, onboarding, adaptive difficulty | ✅ Frontend complete |
| **Phase 7: Backend Integration** | Auth, API endpoints, database, real-time streaming | Pending |
| **Phase 8: Collaboration** | Educator-student sharing, classroom features | Pending |
| **Phase 9: Mobile** | React Native app, offline support | Pending |

> **Note:** Phases 1-6 are implemented in the frontend with mock data and localStorage persistence. Production deployment requires Phase 7 (backend integration) to replace mock data with API calls and add authentication.

---

*This document is the single source of truth for the NeoLearn AI platform. All teams should reference this for architectural decisions, feature scope, and implementation standards. Update this document as decisions evolve.*

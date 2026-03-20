from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
from app.routers import conversations, quizzes, notes, lessons, flashcards, users, search

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await seed_mock_data()
    yield

async def seed_mock_data():
    """Seed the database with mock data if empty."""
    from app.database import async_session
    from app.models.user import User
    from app.models.conversation import Conversation
    from app.models.quiz import Quiz, QuizQuestion
    from app.models.note import Note, NoteBlock
    from app.models.flashcard import FlashcardDeck
    from app.models.lesson import LessonPlan, LessonSection
    from sqlalchemy import select

    async with async_session() as db:
        # Check if user already exists
        result = await db.execute(select(User).where(User.id == settings.mock_user_id))
        if result.scalar_one_or_none():
            return

        # Create mock user
        user = User(
            id=settings.mock_user_id,
            email="sarah@neolearn.ai",
            display_name="Sarah Chen",
            role="student",
            grade_level="10th",
            streak_current=12,
            streak_longest=15,
        )
        db.add(user)

        # Create mock conversations
        chats = [
            Conversation(user_id=settings.mock_user_id, title="Quadratic equations help", subject="math"),
            Conversation(user_id=settings.mock_user_id, title="Photosynthesis explained", subject="science"),
            Conversation(user_id=settings.mock_user_id, title="Essay structure tips", subject="english"),
            Conversation(user_id=settings.mock_user_id, title="World War II timeline", subject="history"),
        ]
        for c in chats:
            db.add(c)

        # Create mock quiz with questions
        quiz1 = Quiz(user_id=settings.mock_user_id, title="Calculus Chapter 4", subject="math", question_count=3, best_score=85.0)
        db.add(quiz1)
        await db.flush()

        questions = [
            QuizQuestion(
                quiz_id=quiz1.id, question_text="What is the derivative of f(x) = 3x\u00b2 + 2x - 5?",
                options=["f'(x) = 6x + 2", "f'(x) = 3x + 2", "f'(x) = 6x\u00b2 + 2", "f'(x) = 6x - 5"],
                correct_index=0,
                hints=["Remember the power rule: d/dx(x\u207f) = nx\u207f\u207b\u00b9", "Apply the rule to each term separately", "The derivative of a constant is 0"],
                explanation="Using the power rule: d/dx(3x\u00b2) = 6x, d/dx(2x) = 2, d/dx(-5) = 0. So f'(x) = 6x + 2.",
                theory="The Power Rule states that for any function f(x) = x\u207f, the derivative f'(x) = nx\u207f\u207b\u00b9.",
                sort_order=0,
            ),
            QuizQuestion(
                quiz_id=quiz1.id, question_text="Which organelle is responsible for producing ATP in eukaryotic cells?",
                options=["Nucleus", "Mitochondria", "Endoplasmic Reticulum", "Golgi Apparatus"],
                correct_index=1,
                hints=["Think about the 'powerhouse' of the cell", "This organelle has its own DNA"],
                explanation="Mitochondria are the powerhouses of the cell, producing ATP through oxidative phosphorylation.",
                theory="Mitochondria perform cellular respiration, converting glucose and oxygen into ATP through the Krebs cycle and electron transport chain.",
                sort_order=1,
            ),
            QuizQuestion(
                quiz_id=quiz1.id, question_text="In Shakespeare's 'Hamlet', what is the 'To be or not to be' soliloquy about?",
                options=["Revenge against Claudius", "The nature of existence and death", "His love for Ophelia", "The legitimacy of his throne"],
                correct_index=1,
                hints=["Consider the philosophical nature of the question itself", "Hamlet is contemplating something deeply personal"],
                explanation="The soliloquy is Hamlet's philosophical meditation on whether it is better to endure life's suffering or to end it through death.",
                theory="This soliloquy from Act 3, Scene 1 is one of the most analyzed passages in English literature.",
                sort_order=2,
            ),
        ]
        for q in questions:
            db.add(q)

        quiz2 = Quiz(user_id=settings.mock_user_id, title="Cell Biology", subject="science", question_count=15)
        quiz3 = Quiz(user_id=settings.mock_user_id, title="French Revolution", subject="history", question_count=10, best_score=92.0)
        db.add(quiz2)
        db.add(quiz3)

        # Create mock notes
        note1 = Note(user_id=settings.mock_user_id, title="Thermodynamics Laws", subject="science", block_count=9, read_time_min=5)
        db.add(note1)
        await db.flush()

        blocks = [
            NoteBlock(note_id=note1.id, block_type="heading", content="First Law of Thermodynamics", sort_order=0),
            NoteBlock(note_id=note1.id, block_type="text", content="Energy cannot be created or destroyed, only transformed from one form to another.", sort_order=1),
            NoteBlock(note_id=note1.id, block_type="callout", content="\U0001f4a1 Key Formula: \u0394U = Q - W", block_data={"emoji": "\U0001f4a1"}, sort_order=2),
            NoteBlock(note_id=note1.id, block_type="heading", content="Second Law of Thermodynamics", sort_order=3),
            NoteBlock(note_id=note1.id, block_type="text", content="In any natural process, the total entropy of an isolated system always increases over time.", sort_order=4),
            NoteBlock(note_id=note1.id, block_type="quiz", content="Quick Check: What happens to entropy in an isolated system?", block_data={"options": ["Decreases", "Stays the same", "Always increases", "Depends on temperature"], "correct": 2}, sort_order=5),
            NoteBlock(note_id=note1.id, block_type="heading", content="Third Law of Thermodynamics", sort_order=6),
            NoteBlock(note_id=note1.id, block_type="text", content="As the temperature approaches absolute zero, the entropy approaches a minimum value.", sort_order=7),
            NoteBlock(note_id=note1.id, block_type="expand", content="Want to know more about absolute zero?", block_data={"expanded": "Absolute zero (0 K or -273.15\u00b0C) is the theoretical lowest temperature."}, sort_order=8),
        ]
        for b in blocks:
            db.add(b)

        note2 = Note(user_id=settings.mock_user_id, title="Algebra Formulas", subject="math", block_count=5, read_time_min=3)
        note3 = Note(user_id=settings.mock_user_id, title="Shakespeare Analysis", subject="english", block_count=4, read_time_min=4)
        db.add(note2)
        db.add(note3)

        # Create mock flashcard decks
        deck1 = FlashcardDeck(user_id=settings.mock_user_id, title="Physics Constants", subject="science", card_count=24, mastered_count=18)
        deck2 = FlashcardDeck(user_id=settings.mock_user_id, title="Vocabulary Set 12", subject="english", card_count=30, mastered_count=22)
        db.add(deck1)
        db.add(deck2)

        # Create mock lesson plans
        lesson1 = LessonPlan(user_id=settings.mock_user_id, title="Intro to Fractions", subject="math", grade_level="5th", duration_min=45, section_count=6)
        db.add(lesson1)
        await db.flush()

        sections = [
            LessonSection(lesson_id=lesson1.id, section_type="objectives", title="Learning Objectives", items=["Understand what fractions represent", "Identify numerator and denominator", "Compare simple fractions", "Represent fractions visually"], sort_order=0),
            LessonSection(lesson_id=lesson1.id, section_type="warmup", title="Warm-up Activity", duration_min=5, content="Pizza Sharing: Show students a picture of a pizza cut into 8 slices.", sort_order=1),
            LessonSection(lesson_id=lesson1.id, section_type="activity", title="Main Activity", duration_min=20, content="Fraction Bars Exploration: Distribute fraction bar manipulatives.", sort_order=2),
            LessonSection(lesson_id=lesson1.id, section_type="practice", title="Guided Practice", duration_min=10, content="Interactive worksheet: Students shade fraction models.", sort_order=3),
            LessonSection(lesson_id=lesson1.id, section_type="assessment", title="Exit Ticket", duration_min=5, content="3 quick questions about fractions.", sort_order=4),
            LessonSection(lesson_id=lesson1.id, section_type="differentiation", title="Differentiation", content="Below level: concrete manipulatives. On level: standard activities. Above level: improper fractions.", sort_order=5),
        ]
        for s in sections:
            db.add(s)

        lesson2 = LessonPlan(user_id=settings.mock_user_id, title="Scientific Method", subject="science", grade_level="6th", duration_min=60, section_count=6)
        db.add(lesson2)

        await db.commit()

app = FastAPI(
    title="NeoLearn AI API",
    description="AI-powered educational platform API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(conversations.router)
app.include_router(quizzes.router)
app.include_router(notes.router)
app.include_router(lessons.router)
app.include_router(flashcards.router)
app.include_router(users.router)
app.include_router(search.router)

@app.get("/health")
async def health_check():
    return {"status": "ok"}

import { create } from "zustand";
import { api } from "@/lib/api";
import { useAppStore } from "@/stores/appStore";
import { useContentStore } from "@/stores/contentStore";
import { useGamificationStore } from "@/stores/gamificationStore";

type ModeId = "qa" | "quiz" | "notes" | "flashcards" | "lesson" | "research" | "prep";

interface ChatMessage {
  id: number;
  role: "user" | "ai";
  text: string;
}

interface ChatState {
  messages: ChatMessage[];
  chatMode: ModeId;
  isTyping: boolean;
  activeConversationId: string | null;
  streamingText: string;

  sendMessage: (content: string) => void;
  setChatMode: (mode: ModeId) => void;
  setIsTyping: (typing: boolean) => void;
  addAiResponse: (text: string) => void;
  clearMessages: () => void;
  setActiveConversationId: (id: string | null) => void;
  sendMessageToApi: (content: string, mode: ModeId) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [
    {
      id: 1,
      role: "ai",
      text: "Hi Sarah! 👋 I'm ready to help you learn. What would you like to work on today?",
    },
  ],
  chatMode: "qa",
  isTyping: false,
  activeConversationId: null,
  streamingText: "",

  sendMessage: (content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: Date.now(), role: "user" as const, text: content },
      ],
      isTyping: true,
    })),

  setChatMode: (mode) => set({ chatMode: mode }),

  setIsTyping: (typing) => set({ isTyping: typing }),

  addAiResponse: (text) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: Date.now(), role: "ai" as const, text },
      ],
      isTyping: false,
    })),

  clearMessages: () =>
    set({
      messages: [
        {
          id: 1,
          role: "ai",
          text: "Hi Sarah! 👋 I'm ready to help you learn. What would you like to work on today?",
        },
      ],
    }),

  setActiveConversationId: (id) => set({ activeConversationId: id }),

  sendMessageToApi: async (content: string, mode: ModeId) => {
    const state = get();

    // 1. Add user message to local state and set typing
    set((s) => ({
      messages: [
        ...s.messages,
        { id: Date.now(), role: "user" as const, text: content },
      ],
      isTyping: true,
      streamingText: "",
    }));

    try {
      // 2. Create conversation if none exists
      let conversationId = state.activeConversationId;
      if (!conversationId) {
        const conv = await api.post<{ id: string }>("/v1/conversations", {
          title: content.slice(0, 80),
          subject: null,
          current_mode: mode,
        });
        conversationId = conv.id;
        set({ activeConversationId: conversationId });
      }

      // 3. Stream the response
      let accumulated = "";

      await api.stream(
        `/v1/conversations/${conversationId}/messages/stream`,
        { content, mode, context: { difficulty: useGamificationStore.getState().getRecommendedDifficulty() } },
        // onToken
        (token: string) => {
          accumulated += token;
          set({ streamingText: accumulated });
        },
        // onArtifact
        (data: unknown) => {
          const artifact = data as {
            artifact_type?: string;
            artifact_data?: unknown;
          };
          const artifactType = artifact.artifact_type;
          if (artifactType === "quiz") {
            useAppStore.getState().setArtifactType("quiz");
            const quizData = artifact.artifact_data as { questions: Array<{
              id: number;
              question: string;
              options: string[];
              correct: number;
              hints: string[];
              explanation: string;
              theory: string;
            }> };
            if (quizData?.questions) {
              useContentStore.getState().setActiveQuiz(quizData.questions);
            }
          } else if (artifactType === "notes") {
            useAppStore.getState().setArtifactType("notes");
            const notesData = artifact.artifact_data as {
              title: string;
              subject: string;
              blocks: Array<{
                id: number;
                type: "heading" | "text" | "callout" | "expand" | "quiz";
                content: string;
                emoji?: string;
                expanded?: string;
                options?: string[];
                correct?: number;
              }>;
            };
            if (notesData) {
              useContentStore.getState().setActiveNotes(notesData);
            }
          } else if (artifactType === "lesson") {
            useAppStore.getState().setArtifactType("lesson");
            const lessonData = artifact.artifact_data as {
              title: string;
              grade: string;
              subject: string;
              duration: string;
              sections: Array<{
                id: number;
                type: string;
                title: string;
                duration?: string;
                content?: string;
                items?: string[];
              }>;
            };
            if (lessonData) {
              useContentStore.getState().setActiveLesson(lessonData);
            }
          }
        },
        // onDone
        () => {
          const finalText = get().streamingText;
          set((s) => ({
            messages: [
              ...s.messages,
              { id: Date.now(), role: "ai" as const, text: finalText },
            ],
            isTyping: false,
            streamingText: "",
          }));
        }
      );
    } catch {
      // On error, stop typing and add error message
      set((s) => ({
        messages: [
          ...s.messages,
          {
            id: Date.now(),
            role: "ai" as const,
            text: "Sorry, I encountered an error. Please try again.",
          },
        ],
        isTyping: false,
        streamingText: "",
      }));
    }
  },
}));

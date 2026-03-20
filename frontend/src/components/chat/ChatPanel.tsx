"use client";

import { useState, useEffect, useRef } from "react";
import { useChatStore } from "@/stores/chatStore";
import { useAppStore } from "@/stores/appStore";
import { useGamificationStore, XP_REWARDS } from "@/stores/gamificationStore";
import { MODES } from "@/lib/constants";
import styles from "./ChatPanel.module.css";

export default function ChatPanel() {
  const { messages, chatMode, isTyping, streamingText, setChatMode, sendMessageToApi } = useChatStore();
  const { setArtifactType, addToast } = useAppStore();
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  // Suppress unused var lint — setArtifactType is now driven by the store's sendMessageToApi,
  // but we keep the import available for any direct artifact-type overrides from the UI.
  void setArtifactType;

  const handleCopy = async (msgId: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      addToast("Copied to clipboard", "success");
      setTimeout(() => setCopiedId(null), 1500);
    } catch (err) {
      console.error("Failed to copy text:", err);
      addToast("Failed to copy", "error");
    }
  };

  const handleSaveToNotes = (text: string) => {
    console.log("[Save to Notes] Will save AI message as note:", text.slice(0, 80));
    addToast("Saved to Notes", "success");
    // TODO: call api.post('/v1/notes', { title: text.slice(0, 50), subject: 'general', content: text })
  };

  const handleQuizThis = (text: string) => {
    console.log("[Quiz This] Will generate quiz from AI message:", text.slice(0, 80));
    addToast("Generating quiz...", "info");
    // TODO: setChatMode('quiz') then sendMessageToApi('Generate a quiz about: ' + text, 'quiz')
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const text = input;
    setInput("");
    sendMessageToApi(text, chatMode);
    useGamificationStore.getState().awardXP(XP_REWARDS.chat_message, "chat_message");
    useGamificationStore.getState().recordModeUsed(chatMode);
  };

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isTyping, streamingText]);

  const currentMode = MODES.find((m) => m.id === chatMode);

  return (
    <div className={styles.chatPanel}>
      {/* Header */}
      <div className={styles.chatHeader}>
        <div className={styles.chatHeaderTitle}>💬 New Conversation</div>
        <span className={styles.chatHeaderTag}>
          {currentMode?.icon} {currentMode?.label}
        </span>
      </div>

      {/* Messages */}
      <div
        className={styles.chatMessages}
        ref={messagesRef}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.chatMsg} ${msg.role === "user" ? styles.chatMsgUser : ""}`}
          >
            <div
              className={`${styles.chatMsgAvatar} ${
                msg.role === "ai" ? styles.avatarAi : styles.avatarUser
              }`}
            >
              {msg.role === "ai" ? "N" : "S"}
            </div>
            <div>
              <div
                className={`${styles.chatMsgBubble} ${
                  msg.role === "ai" ? styles.bubbleAi : styles.bubbleUser
                }`}
              >
                {msg.text}
              </div>
              {msg.role === "ai" && (
                <div className={styles.chatMsgActions}>
                  <button
                    className={styles.chatMsgAction}
                    onClick={() => handleCopy(msg.id, msg.text)}
                  >
                    {copiedId === msg.id ? "✓ Copied" : "📋 Copy"}
                  </button>
                  <button
                    className={styles.chatMsgAction}
                    onClick={() => handleSaveToNotes(msg.text)}
                  >
                    📝 Save to Notes
                  </button>
                  <button
                    className={styles.chatMsgAction}
                    onClick={() => handleQuizThis(msg.text)}
                  >
                    🧠 Quiz This
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Streaming AI message (in-progress) */}
        {isTyping && streamingText && (
          <div className={styles.chatMsg}>
            <div className={`${styles.chatMsgAvatar} ${styles.avatarAi}`}>N</div>
            <div>
              <div className={`${styles.chatMsgBubble} ${styles.bubbleAi}`}>
                {streamingText}
              </div>
            </div>
          </div>
        )}

        {/* Typing indicator — bouncing dots (B1) */}
        {isTyping && !streamingText && (
          <div className={styles.chatMsg}>
            <div className={`${styles.chatMsgAvatar} ${styles.avatarAi}`}>N</div>
            <div className={`${styles.chatMsgBubble} ${styles.bubbleAi} ${styles.typingBubble}`}>
              <span className={styles.typingDot} />
              <span className={styles.typingDot} />
              <span className={styles.typingDot} />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className={styles.chatInputArea}>
        <div className={styles.chatModeBar}>
          {MODES.slice(0, 5).map((mode) => (
            <button
              key={mode.id}
              className={`${styles.chatModePill} ${
                chatMode === mode.id ? styles.chatModePillActive : ""
              }`}
              onClick={() => setChatMode(mode.id)}
            >
              {mode.icon} {mode.label}
            </button>
          ))}
        </div>
        <div className={styles.chatInputRow}>
          <input
            className={styles.chatInput}
            placeholder={`Ask in ${currentMode?.label} mode...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            aria-label="Type your message"
          />
          <button
            className={styles.chatSend}
            onClick={handleSend}
            aria-label="Send message"
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useAppStore } from "@/stores/appStore";
import { useContentStore } from "@/stores/contentStore";
import { useGamificationStore } from "@/stores/gamificationStore";
import { SUBJECTS } from "@/lib/constants";
import StreakBadge from "../ui/StreakBadge";
import styles from "./Sidebar.module.css";

interface SidebarSection {
  key: string;
  label: string;
  icon: string;
  badge: number;
}

export default function Sidebar() {
  const {
    sidebarCollapsed,
    sidebarMobileOpen,
    toggleSidebar,
    toggleSidebarMobile,
    closeSidebarMobile,
    activeSidebarItem,
    navigate,
  } = useAppStore();
  const { chats, notes, quizzes, flashcards, lessons } = useContentStore();

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    chats: true,
    notes: true,
    quizzes: true,
    flashcards: false,
    lessons: false,
  });

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sections: SidebarSection[] = [
    { key: "chats", label: "Chats", icon: "💬", badge: 0 },
    { key: "notes", label: "Notes", icon: "📝", badge: 0 },
    { key: "quizzes", label: "Quizzes", icon: "🧠", badge: quizzes.filter((q) => q.best_score === null).length },
    { key: "flashcards", label: "Flashcards", icon: "🃏", badge: 0 },
    { key: "lessons", label: "Lesson Plans", icon: "📋", badge: 0 },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getItemsForSection = (key: string): any[] => {
    switch (key) {
      case "chats": return chats;
      case "notes": return notes;
      case "quizzes": return quizzes;
      case "flashcards": return flashcards;
      case "lessons": return lessons;
      default: return [];
    }
  };

  const getViewForSection = (key: string) => {
    const map: Record<string, string> = {
      chats: "chat",
      notes: "notes",
      quizzes: "quiz",
      flashcards: "flashcards",
      lessons: "lesson",
    };
    return map[key] || "chat";
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getItemMeta = (key: string, item: any) => {
    switch (key) {
      case "chats": return item.last_message_at as string;
      case "notes": return item.updated_at as string;
      case "quizzes":
        return item.best_score !== null && item.best_score !== undefined
          ? `Score: ${item.best_score}%`
          : `${item.question_count} questions`;
      case "flashcards": return `${item.card_count} cards`;
      case "lessons": return item.grade_level as string;
      default: return "";
    }
  };

  const sidebarClassName = [
    styles.sidebar,
    sidebarCollapsed ? styles.collapsed : "",
    sidebarMobileOpen ? styles.mobileOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        className={styles.hamburger}
        onClick={toggleSidebarMobile}
        aria-label="Toggle navigation menu"
      >
        {sidebarMobileOpen ? "✕" : "☰"}
      </button>

      {/* Mobile overlay */}
      {sidebarMobileOpen && (
        <div className={styles.overlay} onClick={closeSidebarMobile} />
      )}

      <nav className={sidebarClassName} aria-label="Main navigation">
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.logo}>N</div>
          {!sidebarCollapsed && (
            <span className={`${styles.brand} ${styles.collapsibleText}`}>NeoLearn AI</span>
          )}
          <button className={styles.toggle} onClick={toggleSidebar} aria-label="Toggle sidebar">
            {sidebarCollapsed ? "→" : "←"}
          </button>
        </div>

        {/* Search */}
        {!sidebarCollapsed && (
          <>
            <div className={styles.search}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                className={styles.searchInput}
                placeholder="Search everything..."
                data-search-input
                aria-label="Search everything"
              />
              <span className={styles.searchKbd}>⌘K</span>
            </div>

            <div className={styles.newBtn}>
              <button className={styles.newBtnInner} onClick={() => navigate("home")}>
                <span>＋</span> New conversation
              </button>
            </div>

            <div className={styles.dashboardLink}>
              <button className={styles.dashboardBtn} onClick={() => navigate("dashboard")}>
                📊 Progress Dashboard
              </button>
            </div>
          </>
        )}

        {/* Scrollable sections */}
        <div className={styles.scroll}>
          {sections.map((section) => {
            const items = getItemsForSection(section.key);
            return (
              <div className={styles.section} key={section.key}>
                {!sidebarCollapsed ? (
                  <div
                    className={styles.sectionHeader}
                    onClick={() => toggleSection(section.key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleSection(section.key);
                      }
                    }}
                    tabIndex={0}
                    aria-expanded={expandedSections[section.key]}
                    role="button"
                  >
                    <span>
                      {expandedSections[section.key] ? "▾" : "▸"} {section.label}
                    </span>
                    {section.badge > 0 && (
                      <span className={styles.sectionBadge}>{section.badge}</span>
                    )}
                  </div>
                ) : (
                  <div className={styles.sectionIconOnly}>{section.icon}</div>
                )}

                {!sidebarCollapsed && expandedSections[section.key] && (
                  <div className={styles.items}>
                    {items.length === 0 ? (
                      <div className={styles.emptyState}>No {section.label.toLowerCase()} yet</div>
                    ) : (
                      /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                      items.map((item: any) => {
                        const itemId = `${section.key}-${item.id}`;
                        const isActive = activeSidebarItem === itemId;
                        const subject = item.subject as string;
                        const subjectInfo = SUBJECTS[subject as keyof typeof SUBJECTS];

                        return (
                          <div
                            key={item.id as number}
                            className={`${styles.item} ${isActive ? styles.itemActive : ""}`}
                            onClick={() => navigate(getViewForSection(section.key), itemId)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                navigate(getViewForSection(section.key), itemId);
                              }
                            }}
                            tabIndex={0}
                            role="link"
                            aria-current={isActive ? "page" : undefined}
                          >
                            <div
                              className={styles.itemDot}
                              style={{ backgroundColor: subjectInfo?.color || "#666" }}
                            />
                            <div className={styles.itemContent}>
                              <div className={styles.itemTitle}>{item.title as string}</div>
                              <div className={styles.itemMeta}>
                                {getItemMeta(section.key, item)}
                              </div>
                            </div>
                            {section.key === "quizzes" &&
                              item.best_score !== null &&
                              item.best_score !== undefined && (
                                <span
                                  className={styles.itemBadge}
                                  style={{
                                    background:
                                      (item.best_score as number) >= 80
                                        ? "var(--success-soft)"
                                        : "var(--warning-soft)",
                                    color:
                                      (item.best_score as number) >= 80
                                        ? "var(--success)"
                                        : "var(--warning)",
                                  }}
                                >
                                  {item.best_score as number}%
                                </span>
                              )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* User footer */}
        <div className={styles.user}>
          <div className={styles.avatar}>S</div>
          {!sidebarCollapsed && (
            <>
              <div className={styles.userInfo}>
                <div className={styles.userName}>Sarah Chen</div>
                <div className={styles.userMeta}>
                  <span className={styles.userRole}>10th Grade</span>
                  <span className={styles.levelBadge}>Lv {useGamificationStore.getState().xp.level}</span>
                </div>
                <div className={styles.xpBar}>
                  <div
                    className={styles.xpBarFill}
                    style={{
                      width: `${(useGamificationStore.getState().xp.currentLevelXP / useGamificationStore.getState().xp.xpToNextLevel) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <StreakBadge />
            </>
          )}
        </div>
      </nav>
    </>
  );
}

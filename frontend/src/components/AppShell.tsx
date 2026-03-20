"use client";

import { useEffect } from "react";
import { useAppStore } from "@/stores/appStore";
import { useContentStore } from "@/stores/contentStore";
import { useGamificationStore } from "@/stores/gamificationStore";
import Sidebar from "./sidebar/Sidebar";
import HomeView from "./home/HomeView";
import ChatView from "./chat/ChatView";
import StandaloneView from "./StandaloneView";
import ProgressDashboard from "./dashboard/ProgressDashboard";
import OnboardingFlow from "./onboarding/OnboardingFlow";
import Toast from "./ui/Toast";
import XPToast from "./ui/XPToast";
import StreakCelebration from "./ui/StreakCelebration";
import LevelUpModal from "./ui/LevelUpModal";
import AchievementUnlock from "./ui/AchievementUnlock";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import styles from "./AppShell.module.css";

export default function AppShell() {
  const { currentView, artifactType, toasts, removeToast } = useAppStore();
  const fetchSidebarData = useContentStore((s) => s.fetchSidebarData);
  const checkStreak = useGamificationStore((s) => s.checkAndUpdateStreak);
  const hasCompletedOnboarding = useGamificationStore((s) => s.hasCompletedOnboarding);

  useKeyboardShortcuts();

  useEffect(() => {
    fetchSidebarData();
  }, [fetchSidebarData]);

  // Check streak status on app load
  useEffect(() => {
    checkStreak();
  }, [checkStreak]);

  if (!hasCompletedOnboarding) {
    return <OnboardingFlow />;
  }

  return (
    <div className={styles.appContainer}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to content
      </a>
      <Sidebar />
      <div className={styles.mainContent} id="main-content">
        <div key={currentView} className={styles.viewEnter}>
          {currentView === "home" && <HomeView />}
          {currentView === "standalone" && artifactType && <StandaloneView />}
          {currentView === "chat" && <ChatView />}
          {currentView === "dashboard" && <ProgressDashboard />}
        </div>
      </div>
      <Toast toasts={toasts} onDismiss={removeToast} />
      <XPToast />
      <StreakCelebration />
      <LevelUpModal />
      <AchievementUnlock />
    </div>
  );
}

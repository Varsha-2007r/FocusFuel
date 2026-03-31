import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

const BREAK_SUGGESTIONS = [
  { id: 1, title: 'Eye Relaxation', desc: 'Look 20ft away for 20 seconds', icon: '👁️', duration: '20 sec', category: 'eyes' },
  { id: 2, title: 'Neck Stretch', desc: 'Slowly roll your neck side to side', icon: '🧘', duration: '1 min', category: 'stretch' },
  { id: 3, title: 'Drink Water', desc: 'Hydrate! Drink a full glass of water', icon: '💧', duration: '30 sec', category: 'hydration' },
  { id: 4, title: 'Deep Breathing', desc: 'Inhale 4s, hold 4s, exhale 4s', icon: '🌬️', duration: '2 min', category: 'breathing' },
  { id: 5, title: 'Shoulder Rolls', desc: 'Roll shoulders forward and backward', icon: '💪', duration: '1 min', category: 'stretch' },
  { id: 6, title: 'Walk Around', desc: 'Take a short walk to reset focus', icon: '🚶', duration: '5 min', category: 'movement' },
  { id: 7, title: 'Hand Stretch', desc: 'Stretch fingers and wrists', icon: '🤲', duration: '1 min', category: 'stretch' },
  { id: 8, title: 'Mindful Moment', desc: 'Close eyes and clear your mind', icon: '🧠', duration: '2 min', category: 'mental' },
];

const BADGES = [
  { id: 'beginner', title: 'Beginner', desc: 'Complete your first session', icon: '🌱', requirement: 1, type: 'sessions' },
  { id: 'consistent', title: 'Consistent Learner', desc: 'Complete 10 sessions', icon: '📚', requirement: 10, type: 'sessions' },
  { id: 'focus_master', title: 'Focus Master', desc: 'Complete 50 sessions', icon: '🏆', requirement: 50, type: 'sessions' },
  { id: 'time_warrior', title: 'Time Warrior', desc: 'Study for 10 hours total', icon: '⏱️', requirement: 600, type: 'minutes' },
  { id: 'streak_3', title: '3-Day Streak', desc: 'Study 3 days in a row', icon: '🔥', requirement: 3, type: 'streak' },
];

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(true);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalMinutes: 0,
    totalSessions: 0,
    todayMinutes: 0,
    weekMinutes: 0,
    streak: 0,
    points: 0,
    focusScore: 0,
    sessionHistory: [],
    lastStudyDate: null,
  });
  const [earnedBadges, setEarnedBadges] = useState([]);
  const [breakIndex, setBreakIndex] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedStats = await AsyncStorage.getItem('focusfuel_stats');
      const savedBadges = await AsyncStorage.getItem('focusfuel_badges');
      const savedDark = await AsyncStorage.getItem('focusfuel_dark');
      const savedUser = await AsyncStorage.getItem('focusfuel_user');
      if (savedStats) setStats(JSON.parse(savedStats));
      if (savedBadges) setEarnedBadges(JSON.parse(savedBadges));
      if (savedDark !== null) setDarkMode(JSON.parse(savedDark));
      if (savedUser) setUser(JSON.parse(savedUser));
    } catch (e) {}
  };

  const saveStats = async (newStats) => {
    await AsyncStorage.setItem('focusfuel_stats', JSON.stringify(newStats));
  };

  const completeSession = async (minutes) => {
    const today = new Date().toDateString();
    const newSessionCount = sessionCount + 1;
    setSessionCount(newSessionCount);

    const newStats = {
      ...stats,
      totalMinutes: stats.totalMinutes + minutes,
      totalSessions: stats.totalSessions + 1,
      todayMinutes: stats.todayMinutes + minutes,
      weekMinutes: stats.weekMinutes + minutes,
      points: stats.points + Math.floor(minutes * 2),
      focusScore: Math.min(100, Math.floor(((stats.totalSessions + 1) * 10) / 5)),
      sessionHistory: [
        ...stats.sessionHistory,
        { date: today, minutes, timestamp: Date.now() },
      ],
      lastStudyDate: today,
      streak: stats.lastStudyDate === new Date(Date.now() - 86400000).toDateString()
        ? stats.streak + 1
        : stats.lastStudyDate === today ? stats.streak : 1,
    };

    setStats(newStats);
    await saveStats(newStats);
    checkBadges(newStats);

    // Rotate break suggestion based on session count
    setBreakIndex((newSessionCount) % BREAK_SUGGESTIONS.length);
  };

  const checkBadges = async (newStats) => {
    const newBadges = [...earnedBadges];
    BADGES.forEach((badge) => {
      if (newBadges.find((b) => b.id === badge.id)) return;
      if (badge.type === 'sessions' && newStats.totalSessions >= badge.requirement) newBadges.push(badge);
      if (badge.type === 'minutes' && newStats.totalMinutes >= badge.requirement) newBadges.push(badge);
      if (badge.type === 'streak' && newStats.streak >= badge.requirement) newBadges.push(badge);
    });
    setEarnedBadges(newBadges);
    await AsyncStorage.setItem('focusfuel_badges', JSON.stringify(newBadges));
  };

  const getSmartBreakSuggestions = (sessionDuration) => {
    // Adjust suggestions based on session duration
    if (sessionDuration >= 50) {
      return BREAK_SUGGESTIONS.filter((b) => ['movement', 'stretch', 'hydration'].includes(b.category));
    } else if (sessionDuration >= 25) {
      return BREAK_SUGGESTIONS.filter((b) => ['eyes', 'breathing', 'hydration'].includes(b.category));
    }
    return BREAK_SUGGESTIONS.slice(breakIndex, breakIndex + 3);
  };

  const toggleDarkMode = async () => {
    const next = !darkMode;
    setDarkMode(next);
    await AsyncStorage.setItem('focusfuel_dark', JSON.stringify(next));
  };

  const loginUser = async (userData) => {
    setUser(userData);
    await AsyncStorage.setItem('focusfuel_user', JSON.stringify(userData));
  };

  const logoutUser = async () => {
    setUser(null);
    await AsyncStorage.removeItem('focusfuel_user');
  };

  return (
    <AppContext.Provider value={{
      darkMode, toggleDarkMode,
      user, loginUser, logoutUser,
      stats, completeSession,
      earnedBadges, BADGES,
      getSmartBreakSuggestions,
      BREAK_SUGGESTIONS,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);

import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import StatCard from '../components/StatCard';
import { colors, spacing, radius, typography } from '../theme';

export default function HomeScreen({ navigation }) {
  const { darkMode, toggleDarkMode, user, stats } = useApp();
  const theme = darkMode ? colors.dark : colors.light;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const focusScore = Math.min(100, stats.focusScore || 0);
  const hours = Math.floor(stats.totalMinutes / 60);
  const mins = stats.totalMinutes % 60;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient colors={['#6C63FF', '#4A42CC']} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>Good {getTimeOfDay()} 👋</Text>
            <Text style={styles.userName}>{user?.name || 'Learner'}</Text>
          </View>
          <TouchableOpacity onPress={toggleDarkMode} style={styles.themeBtn}>
            <Text style={{ fontSize: 22 }}>{darkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>

        {/* Focus Score Bar */}
        <View style={styles.scoreContainer}>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Focus Score</Text>
            <Text style={styles.scoreValue}>{focusScore}%</Text>
          </View>
          <View style={styles.scoreBarBg}>
            <Animated.View style={[styles.scoreBar, { width: `${focusScore}%` }]} />
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          {/* Stats Grid */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Progress</Text>
          <View style={styles.statsRow}>
            <StatCard icon="⏱️" label="Total Time" value={`${hours}h ${mins}m`} gradient={['#6C63FF', '#8B85FF']} darkMode={darkMode} />
            <StatCard icon="🎯" label="Sessions" value={stats.totalSessions} gradient={['#FA8231', '#FF6584']} darkMode={darkMode} />
          </View>
          <View style={styles.statsRow}>
            <StatCard icon="📅" label="Today" value={`${stats.todayMinutes}m`} gradient={['#43E97B', '#38F9D7']} darkMode={darkMode} />
            <StatCard icon="🔥" label="Streak" value={`${stats.streak} days`} gradient={['#FF6584', '#FF8E53']} darkMode={darkMode} />
          </View>

          {/* Start Session CTA */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Ready to Focus?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Timer')} activeOpacity={0.85}>
            <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.ctaBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={styles.ctaIcon}>⚡</Text>
              <View>
                <Text style={styles.ctaTitle}>Start Study Session</Text>
                <Text style={styles.ctaSubtitle}>Choose 25, 50 min or custom</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Quick Tips */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Tips</Text>
          {TIPS.map((tip, i) => (
            <View key={i} style={[styles.tipCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={styles.tipIcon}>{tip.icon}</Text>
              <Text style={[styles.tipText, { color: theme.textSecondary }]}>{tip.text}</Text>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const TIPS = [
  { icon: '🎯', text: 'Focus on one task at a time for maximum productivity.' },
  { icon: '💧', text: 'Stay hydrated — drink water every 30 minutes.' },
  { icon: '👁️', text: 'Follow the 20-20-20 rule to reduce eye strain.' },
];

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 56, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { ...typography.body, color: 'rgba(255,255,255,0.8)' },
  userName: { ...typography.h2, color: '#fff' },
  themeBtn: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: radius.full, padding: 10 },
  scoreContainer: { marginTop: spacing.md },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  scoreLabel: { ...typography.body, color: 'rgba(255,255,255,0.8)' },
  scoreValue: { ...typography.h4, color: '#fff' },
  scoreBarBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: radius.full },
  scoreBar: { height: 8, backgroundColor: '#fff', borderRadius: radius.full },
  scroll: { padding: spacing.lg, paddingBottom: 100 },
  sectionTitle: { ...typography.h4, marginBottom: spacing.sm, marginTop: spacing.md },
  statsRow: { flexDirection: 'row', marginHorizontal: -6 },
  ctaBtn: { borderRadius: radius.lg, padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 16 },
  ctaIcon: { fontSize: 36 },
  ctaTitle: { ...typography.h4, color: '#fff' },
  ctaSubtitle: { ...typography.caption, color: 'rgba(255,255,255,0.8)' },
  tipCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, marginBottom: 8, borderWidth: 1, gap: 12 },
  tipIcon: { fontSize: 20 },
  tipText: { ...typography.body, flex: 1 },
});

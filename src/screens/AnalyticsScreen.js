import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius, typography } from '../theme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AnalyticsScreen() {
  const { darkMode, stats } = useApp();
  const theme = darkMode ? colors.dark : colors.light;
  const barAnims = useRef(DAYS.map(() => new Animated.Value(0))).current;

  const weekData = getWeekData(stats.sessionHistory);
  const maxVal = Math.max(...weekData, 1);

  useEffect(() => {
    const anims = weekData.map((val, i) =>
      Animated.timing(barAnims[i], {
        toValue: val / maxVal,
        duration: 600 + i * 80,
        useNativeDriver: false,
      })
    );
    Animated.stagger(80, anims).start();
  }, [stats.totalSessions]);

  const hours = Math.floor(stats.totalMinutes / 60);
  const mins = stats.totalMinutes % 60;
  const avgSession = stats.totalSessions > 0
    ? Math.round(stats.totalMinutes / stats.totalSessions)
    : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient colors={['#FA8231', '#FF6584']} style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
        <Text style={styles.headerSub}>Track your progress</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          {[
            { label: 'Total Time', value: `${hours}h ${mins}m`, icon: '⏱️', grad: ['#6C63FF', '#8B85FF'] },
            { label: 'Sessions', value: stats.totalSessions, icon: '🎯', grad: ['#FA8231', '#FF6584'] },
            { label: 'Avg Session', value: `${avgSession}m`, icon: '📊', grad: ['#43E97B', '#38F9D7'] },
            { label: 'Streak', value: `${stats.streak}d`, icon: '🔥', grad: ['#FF6584', '#FF8E53'] },
          ].map((item) => (
            <LinearGradient key={item.label} colors={item.grad} style={styles.summaryCard}>
              <Text style={styles.summaryIcon}>{item.icon}</Text>
              <Text style={styles.summaryValue}>{item.value}</Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </LinearGradient>
          ))}
        </View>

        {/* Weekly Bar Chart */}
        <View style={[styles.chartCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.chartTitle, { color: theme.text }]}>This Week</Text>
          <View style={styles.chart}>
            {DAYS.map((day, i) => (
              <View key={day} style={styles.barCol}>
                <View style={styles.barWrapper}>
                  <Animated.View
                    style={[
                      styles.bar,
                      {
                        height: barAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0, 120] }),
                        backgroundColor: i === new Date().getDay() ? colors.primary : colors.primaryLight,
                        opacity: weekData[i] > 0 ? 1 : 0.3,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: theme.textSecondary }]}>{day}</Text>
                {weekData[i] > 0 && (
                  <Text style={[styles.barValue, { color: theme.textMuted }]}>{weekData[i]}m</Text>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Focus Score */}
        <View style={[styles.scoreCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.chartTitle, { color: theme.text }]}>Focus Score</Text>
          <View style={styles.scoreRow}>
            <Text style={[styles.scoreBig, { color: colors.primary }]}>{stats.focusScore || 0}</Text>
            <Text style={[styles.scoreMax, { color: theme.textSecondary }]}>/100</Text>
          </View>
          <View style={[styles.scoreBarBg, { backgroundColor: theme.border }]}>
            <LinearGradient
              colors={['#6C63FF', '#8B85FF']}
              style={[styles.scoreBarFill, { width: `${stats.focusScore || 0}%` }]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            />
          </View>
          <Text style={[styles.scoreHint, { color: theme.textMuted }]}>
            {stats.focusScore >= 80 ? '🏆 Excellent focus!' : stats.focusScore >= 50 ? '📈 Keep it up!' : '🌱 Just getting started'}
          </Text>
        </View>

        {/* Recent Sessions */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Sessions</Text>
        {stats.sessionHistory.slice(-5).reverse().map((s, i) => (
          <View key={i} style={[styles.sessionRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={{ fontSize: 20 }}>📖</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sessionDate, { color: theme.text }]}>{s.date}</Text>
              <Text style={[styles.sessionDur, { color: theme.textSecondary }]}>{s.minutes} minutes</Text>
            </View>
            <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.sessionBadge}>
              <Text style={styles.sessionPoints}>+{s.minutes * 2}pts</Text>
            </LinearGradient>
          </View>
        ))}
        {stats.sessionHistory.length === 0 && (
          <Text style={[styles.empty, { color: theme.textMuted }]}>No sessions yet. Start studying! 🚀</Text>
        )}
      </ScrollView>
    </View>
  );
}

function getWeekData(history) {
  const data = new Array(7).fill(0);
  const now = new Date();
  history.forEach((s) => {
    const d = new Date(s.timestamp);
    const diff = Math.floor((now - d) / 86400000);
    if (diff < 7) {
      const dayIndex = d.getDay();
      data[dayIndex] += s.minutes;
    }
  });
  return data;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 56, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  headerTitle: { ...typography.h2, color: '#fff' },
  headerSub: { ...typography.body, color: 'rgba(255,255,255,0.8)' },
  scroll: { padding: spacing.lg, paddingBottom: 100 },
  summaryRow: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: spacing.md },
  summaryCard: { width: '46%', margin: '2%', borderRadius: radius.lg, padding: spacing.md, alignItems: 'center' },
  summaryIcon: { fontSize: 24, marginBottom: 4 },
  summaryValue: { ...typography.h3, color: '#fff' },
  summaryLabel: { ...typography.caption, color: 'rgba(255,255,255,0.8)' },
  chartCard: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1 },
  chartTitle: { ...typography.h4, marginBottom: spacing.md },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140 },
  barCol: { alignItems: 'center', flex: 1 },
  barWrapper: { height: 120, justifyContent: 'flex-end' },
  bar: { width: 24, borderRadius: radius.sm },
  barLabel: { ...typography.caption, marginTop: 4 },
  barValue: { fontSize: 9 },
  scoreCard: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1 },
  scoreRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: spacing.sm },
  scoreBig: { fontSize: 48, fontFamily: 'Poppins_700Bold' },
  scoreMax: { ...typography.h3, marginBottom: 8, marginLeft: 4 },
  scoreBarBg: { height: 10, borderRadius: radius.full, overflow: 'hidden' },
  scoreBarFill: { height: 10, borderRadius: radius.full },
  scoreHint: { ...typography.caption, marginTop: spacing.sm },
  sectionTitle: { ...typography.h4, marginBottom: spacing.sm },
  sessionRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, marginBottom: 8, borderWidth: 1, gap: 12 },
  sessionDate: { ...typography.body },
  sessionDur: { ...typography.caption },
  sessionBadge: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  sessionPoints: { ...typography.caption, color: '#fff' },
  empty: { ...typography.body, textAlign: 'center', marginTop: spacing.xl },
});

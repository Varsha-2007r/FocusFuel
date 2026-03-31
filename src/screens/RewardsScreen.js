import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius, typography } from '../theme';

export default function RewardsScreen() {
  const { darkMode, stats, earnedBadges, BADGES } = useApp();
  const theme = darkMode ? colors.dark : colors.light;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const level = getLevel(stats.points);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient colors={['#FF6584', '#FA8231']} style={styles.header}>
        <Text style={styles.headerTitle}>Rewards</Text>
        <Text style={styles.headerSub}>Your achievements</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
          {/* Points Card */}
          <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.pointsCard}>
            <Text style={styles.pointsIcon}>⚡</Text>
            <Text style={styles.pointsValue}>{stats.points}</Text>
            <Text style={styles.pointsLabel}>Total Points</Text>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>{level.icon} {level.name}</Text>
            </View>
          </LinearGradient>

          {/* Level Progress */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.levelRow}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>Level Progress</Text>
              <Text style={[styles.levelNext, { color: colors.primary }]}>{level.next} pts to next</Text>
            </View>
            <View style={[styles.progressBg, { backgroundColor: theme.border }]}>
              <LinearGradient
                colors={['#6C63FF', '#8B85FF']}
                style={[styles.progressFill, { width: `${level.progress}%` }]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              />
            </View>
          </View>

          {/* Badges */}
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Badges</Text>
          <View style={styles.badgesGrid}>
            {BADGES.map((badge) => {
              const earned = earnedBadges.find((b) => b.id === badge.id);
              return (
                <View
                  key={badge.id}
                  style={[
                    styles.badgeCard,
                    { backgroundColor: theme.card, borderColor: earned ? colors.primary : theme.border },
                    earned && styles.badgeEarned,
                  ]}
                >
                  <Text style={[styles.badgeIcon, { opacity: earned ? 1 : 0.3 }]}>{badge.icon}</Text>
                  <Text style={[styles.badgeTitle, { color: earned ? theme.text : theme.textMuted }]}>
                    {badge.title}
                  </Text>
                  <Text style={[styles.badgeDesc, { color: theme.textMuted }]}>{badge.desc}</Text>
                  {earned && (
                    <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.earnedTag}>
                      <Text style={styles.earnedText}>✓ Earned</Text>
                    </LinearGradient>
                  )}
                </View>
              );
            })}
          </View>

          {/* Stats Summary */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Your Journey</Text>
            {[
              { label: 'Sessions Completed', value: stats.totalSessions, icon: '🎯' },
              { label: 'Total Study Time', value: `${Math.floor(stats.totalMinutes / 60)}h ${stats.totalMinutes % 60}m`, icon: '⏱️' },
              { label: 'Current Streak', value: `${stats.streak} days`, icon: '🔥' },
              { label: 'Badges Earned', value: `${earnedBadges.length}/${BADGES.length}`, icon: '🏅' },
            ].map((item) => (
              <View key={item.label} style={styles.journeyRow}>
                <Text style={styles.journeyIcon}>{item.icon}</Text>
                <Text style={[styles.journeyLabel, { color: theme.textSecondary }]}>{item.label}</Text>
                <Text style={[styles.journeyValue, { color: theme.text }]}>{item.value}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function getLevel(points) {
  const levels = [
    { name: 'Beginner', icon: '🌱', min: 0, max: 100 },
    { name: 'Learner', icon: '📚', min: 100, max: 300 },
    { name: 'Scholar', icon: '🎓', min: 300, max: 700 },
    { name: 'Expert', icon: '⚡', min: 700, max: 1500 },
    { name: 'Master', icon: '🏆', min: 1500, max: 3000 },
  ];
  const current = levels.findLast((l) => points >= l.min) || levels[0];
  const progress = Math.min(100, ((points - current.min) / (current.max - current.min)) * 100);
  return { ...current, progress, next: Math.max(0, current.max - points) };
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 56, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  headerTitle: { ...typography.h2, color: '#fff' },
  headerSub: { ...typography.body, color: 'rgba(255,255,255,0.8)' },
  scroll: { padding: spacing.lg, paddingBottom: 100 },
  pointsCard: { borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', marginBottom: spacing.md },
  pointsIcon: { fontSize: 48 },
  pointsValue: { fontSize: 56, fontFamily: 'Poppins_700Bold', color: '#fff' },
  pointsLabel: { ...typography.body, color: 'rgba(255,255,255,0.8)' },
  levelBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: radius.full, paddingHorizontal: 16, paddingVertical: 6, marginTop: 8 },
  levelText: { ...typography.body, color: '#fff' },
  card: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1 },
  cardTitle: { ...typography.h4, marginBottom: spacing.sm },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  levelNext: { ...typography.caption },
  progressBg: { height: 10, borderRadius: radius.full, overflow: 'hidden' },
  progressFill: { height: 10, borderRadius: radius.full },
  sectionTitle: { ...typography.h4, marginBottom: spacing.sm },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: spacing.md },
  badgeCard: { width: '46%', margin: '2%', borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', borderWidth: 1.5 },
  badgeEarned: { borderWidth: 2 },
  badgeIcon: { fontSize: 36, marginBottom: 8 },
  badgeTitle: { ...typography.caption, fontFamily: 'Poppins_600SemiBold', textAlign: 'center', marginBottom: 4 },
  badgeDesc: { fontSize: 10, textAlign: 'center', marginBottom: 8 },
  earnedTag: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  earnedText: { fontSize: 10, color: '#fff' },
  journeyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  journeyIcon: { fontSize: 20 },
  journeyLabel: { ...typography.body, flex: 1 },
  journeyValue: { ...typography.h4 },
});

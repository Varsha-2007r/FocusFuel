import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Animated, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import CircularTimer from '../components/CircularTimer';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius, typography } from '../theme';

const PRESETS = [
  { label: '25 min', value: 25, icon: '🍅' },
  { label: '50 min', value: 50, icon: '🔥' },
  { label: 'Custom', value: 0, icon: '⚙️' },
];

export default function TimerScreen() {
  const { darkMode, completeSession, getSmartBreakSuggestions } = useApp();
  const theme = darkMode ? colors.dark : colors.light;

  const [selectedPreset, setSelectedPreset] = useState(25);
  const [customMin, setCustomMin] = useState('');
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showBreak, setShowBreak] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [completedDuration, setCompletedDuration] = useState(0);

  const intervalRef = useRef(null);
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const handleSessionComplete = () => {
    const mins = Math.round(totalSeconds / 60);
    setCompletedDuration(mins);
    completeSession(mins);
    setShowBreak(true);
  };

  const selectPreset = (preset) => {
    if (preset.value === 0) {
      setShowCustom(true);
      return;
    }
    setSelectedPreset(preset.value);
    const secs = preset.value * 60;
    setTotalSeconds(secs);
    setTimeLeft(secs);
    setIsRunning(false);
  };

  const applyCustom = () => {
    const mins = parseInt(customMin);
    if (!mins || mins < 1 || mins > 180) return;
    setSelectedPreset(mins);
    setTotalSeconds(mins * 60);
    setTimeLeft(mins * 60);
    setIsRunning(false);
    setShowCustom(false);
  };

  const reset = () => {
    setIsRunning(false);
    setTimeLeft(totalSeconds);
  };

  const toggleTimer = () => {
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    setIsRunning((prev) => !prev);
  };

  const progress = totalSeconds > 0 ? (totalSeconds - timeLeft) / totalSeconds : 0;
  const breakSuggestions = getSmartBreakSuggestions(completedDuration);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <LinearGradient colors={['#6C63FF', '#4A42CC']} style={styles.header}>
        <Text style={styles.headerTitle}>Study Timer</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Preset Selector */}
        <View style={styles.presets}>
          {PRESETS.map((p) => (
            <TouchableOpacity
              key={p.label}
              style={[
                styles.presetBtn,
                { backgroundColor: theme.card, borderColor: theme.border },
                selectedPreset === p.value && styles.presetActive,
              ]}
              onPress={() => selectPreset(p)}
            >
              <Text style={styles.presetIcon}>{p.icon}</Text>
              <Text style={[styles.presetLabel, { color: selectedPreset === p.value ? '#fff' : theme.text }]}>
                {p.value === 0 ? 'Custom' : p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Timer */}
        <View style={styles.timerContainer}>
          <CircularTimer
            progress={progress} timeLeft={timeLeft}
            totalTime={totalSeconds} darkMode={darkMode} isRunning={isRunning}
          />
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={[styles.controlBtn, { backgroundColor: theme.card, borderColor: theme.border }]} onPress={reset}>
            <Text style={styles.controlIcon}>🔄</Text>
          </TouchableOpacity>

          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <TouchableOpacity onPress={toggleTimer} activeOpacity={0.85}>
              <LinearGradient
                colors={isRunning ? ['#FF6584', '#FA8231'] : ['#6C63FF', '#8B85FF']}
                style={styles.mainBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={styles.mainBtnText}>{isRunning ? '⏸ Pause' : '▶ Start'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={handleSessionComplete}
          >
            <Text style={styles.controlIcon}>✅</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.hint, { color: theme.textMuted }]}>
          {isRunning ? 'Stay focused! You got this 💪' : 'Press Start to begin your session'}
        </Text>
      </ScrollView>

      {/* Custom Time Modal */}
      <Modal visible={showCustom} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Custom Duration</Text>
            <TextInput
              style={[styles.customInput, { color: theme.text, borderColor: theme.border }]}
              placeholder="Minutes (1-180)" placeholderTextColor={theme.textMuted}
              keyboardType="number-pad" value={customMin} onChangeText={setCustomMin}
            />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.card }]} onPress={() => setShowCustom(false)}>
                <Text style={{ color: theme.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={applyCustom} style={{ flex: 1 }}>
                <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.modalBtn}>
                  <Text style={{ color: '#fff' }}>Apply</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Break Suggestions Modal */}
      <Modal visible={showBreak} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.breakCard, { backgroundColor: theme.surface }]}>
            <Text style={styles.breakEmoji}>🎉</Text>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Session Complete!</Text>
            <Text style={[styles.breakSubtitle, { color: theme.textSecondary }]}>
              Great work! Take a smart break:
            </Text>
            {breakSuggestions.slice(0, 3).map((s) => (
              <View key={s.id} style={[styles.breakItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={styles.breakItemIcon}>{s.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.breakItemTitle, { color: theme.text }]}>{s.title}</Text>
                  <Text style={[styles.breakItemDesc, { color: theme.textSecondary }]}>{s.desc}</Text>
                </View>
                <Text style={[styles.breakDuration, { color: colors.primary }]}>{s.duration}</Text>
              </View>
            ))}
            <TouchableOpacity onPress={() => { setShowBreak(false); reset(); }} style={{ marginTop: 8 }}>
              <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.modalBtn}>
                <Text style={{ color: '#fff', ...typography.h4 }}>Start New Session</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 56, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  headerTitle: { ...typography.h2, color: '#fff' },
  scroll: { padding: spacing.lg, paddingBottom: 100, alignItems: 'center' },
  presets: { flexDirection: 'row', gap: 10, marginBottom: spacing.xl },
  presetBtn: { flex: 1, alignItems: 'center', padding: spacing.sm, borderRadius: radius.md, borderWidth: 1 },
  presetActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  presetIcon: { fontSize: 20, marginBottom: 4 },
  presetLabel: { ...typography.caption },
  timerContainer: { marginVertical: spacing.xl },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: spacing.md },
  controlBtn: { width: 52, height: 52, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  controlIcon: { fontSize: 20 },
  mainBtn: { borderRadius: radius.full, paddingHorizontal: 40, paddingVertical: 16 },
  mainBtnText: { ...typography.h4, color: '#fff' },
  hint: { ...typography.caption, marginTop: spacing.sm },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, gap: 16 },
  breakCard: { borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, gap: 12 },
  modalTitle: { ...typography.h3, textAlign: 'center' },
  breakEmoji: { fontSize: 48, textAlign: 'center' },
  breakSubtitle: { ...typography.body, textAlign: 'center' },
  customInput: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, ...typography.body },
  modalBtn: { borderRadius: radius.md, padding: spacing.md, alignItems: 'center', flex: 1 },
  breakItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, gap: 12 },
  breakItemIcon: { fontSize: 28 },
  breakItemTitle: { ...typography.h4 },
  breakItemDesc: { ...typography.caption },
  breakDuration: { ...typography.caption, fontFamily: 'Poppins_600SemiBold' },
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, typography } from '../theme';

export default function StatCard({ icon, label, value, gradient, darkMode }) {
  const theme = darkMode ? colors.dark : colors.light;
  return (
    <LinearGradient colors={gradient} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={[styles.label, { color: 'rgba(255,255,255,0.8)' }]}>{label}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, borderRadius: radius.lg, padding: 16,
    alignItems: 'center', margin: 6, minHeight: 100,
  },
  icon: { fontSize: 28, marginBottom: 6 },
  value: { ...typography.h3, color: '#fff', marginBottom: 2 },
  label: { ...typography.caption, textAlign: 'center' },
});

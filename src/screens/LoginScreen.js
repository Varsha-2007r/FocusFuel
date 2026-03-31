import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Animated, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius, typography } from '../theme';

export default function LoginScreen({ navigation }) {
  const { loginUser } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const handleAuth = () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      shake();
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email');
      shake();
      return;
    }
    loginUser({ email, name: name || email.split('@')[0], provider: 'email' });
    navigation.replace('Main');
  };

  const handleGoogle = () => {
    // Google OAuth placeholder — wire up expo-auth-session for production
    loginUser({ email: 'user@gmail.com', name: 'Google User', provider: 'google' });
    navigation.replace('Main');
  };

  return (
    <LinearGradient colors={['#0F0F1A', '#1A1A2E']} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>⚡</Text>
          <Text style={styles.title}>FocusFuel</Text>
          <Text style={styles.subtitle}>{isLogin ? 'Welcome back!' : 'Create your account'}</Text>

          <Animated.View style={[styles.form, { transform: [{ translateX: shakeAnim }] }]}>
            {!isLogin && (
              <TextInput
                style={styles.input} placeholder="Full Name" placeholderTextColor="#606080"
                value={name} onChangeText={setName} autoCapitalize="words"
              />
            )}
            <TextInput
              style={styles.input} placeholder="Email" placeholderTextColor="#606080"
              value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
            />
            <TextInput
              style={styles.input} placeholder="Password" placeholderTextColor="#606080"
              value={password} onChangeText={setPassword} secureTextEntry
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity onPress={handleAuth} activeOpacity={0.85}>
              <LinearGradient colors={['#6C63FF', '#8B85FF']} style={styles.btn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={styles.btnText}>{isLogin ? 'Sign In' : 'Sign Up'}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.line} />
            </View>

            <TouchableOpacity style={styles.googleBtn} onPress={handleGoogle} activeOpacity={0.85}>
              <Text style={styles.googleText}>🔵  Continue with Google</Text>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(''); }}>
            <Text style={styles.toggle}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <Text style={{ color: colors.primary }}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  logo: { fontSize: 60, marginBottom: 8 },
  title: { ...typography.h1, color: '#fff' },
  subtitle: { ...typography.body, color: colors.dark.textSecondary, marginBottom: spacing.xl },
  form: { width: '100%', gap: 12 },
  input: {
    backgroundColor: colors.dark.surface, borderRadius: radius.md,
    padding: spacing.md, color: '#fff', ...typography.body,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  error: { color: colors.accent, ...typography.caption, textAlign: 'center' },
  btn: { borderRadius: radius.md, padding: spacing.md, alignItems: 'center', marginTop: 4 },
  btnText: { ...typography.h4, color: '#fff' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  line: { flex: 1, height: 1, backgroundColor: colors.dark.border },
  orText: { color: colors.dark.textMuted, marginHorizontal: 12, ...typography.caption },
  googleBtn: {
    backgroundColor: colors.dark.surface, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center', borderWidth: 1, borderColor: colors.dark.border,
  },
  googleText: { color: '#fff', ...typography.body },
  toggle: { color: colors.dark.textSecondary, marginTop: spacing.lg, ...typography.body },
});

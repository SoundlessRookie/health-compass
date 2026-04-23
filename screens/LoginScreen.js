import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  registerUser,
  loginUser,
  isLoggedIn,
  hasCompletedOnboarding,
} from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import Button from '../components/ui/Button';

export default function LoginScreen({ navigation }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // After any successful login/register, figure out whether this account has
  // already seen the welcome tour and route accordingly. Keeps the navigation
  // decision in one place instead of scattering it through every branch.
  const routeAfterAuth = async () => {
    const seen = await hasCompletedOnboarding();
    navigation.replace(seen ? 'Main' : 'Onboarding');
  };

  useEffect(() => {
    (async () => {
      if (await isLoggedIn()) await routeAfterAuth();
    })();
  }, [navigation]);

  const submit = async () => {
    if (!name || !password) {
      setError('Enter name and password.');
      return;
    }
    setLoading(true);
    setError('');

    if (isRegister) {
      const ok = await registerUser(name.trim(), password);
      if (!ok) {
        setLoading(false);
        setError('Username already exists.');
        return;
      }
      await loginUser(name.trim(), password);
      await routeAfterAuth();
      return;
    }

    const ok = await loginUser(name.trim(), password);
    setLoading(false);
    if (ok) await routeAfterAuth();
    else setError('Invalid credentials.');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <Text style={styles.kicker}>Health Compass</Text>
          <Text style={styles.title}>
            {isRegister ? 'Create account' : 'Welcome back'}
          </Text>
          <Text style={styles.subtitle}>
            {isRegister
              ? 'Start tracking your wellness today.'
              : 'Sign in to continue your journey.'}
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Enter your name"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              secureTextEntry
              placeholder="Enter your password"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            title={loading ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
            onPress={submit}
            disabled={loading}
            style={styles.primaryBtn}
          />

          <Pressable
            onPress={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
            style={styles.switchButton}
          >
            <Text style={styles.switchText}>
              {isRegister ? 'Already have an account? ' : 'New here? '}
              <Text style={styles.switchLink}>
                {isRegister ? 'Sign in' : 'Create one'}
              </Text>
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    justifyContent: 'center',
  },
  kicker: {
    fontSize: type.label,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: type.body,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  field: { marginBottom: spacing.lg },
  label: {
    fontSize: type.label,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: type.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  error: {
    marginTop: spacing.md,
    color: colors.danger,
    fontSize: type.bodySmall,
    textAlign: 'center',
  },
  primaryBtn: { marginTop: spacing.xl },
  switchButton: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  switchText: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  switchLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});

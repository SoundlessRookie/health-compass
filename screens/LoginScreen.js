import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { registerUser, loginUser } from '../services/auth';
import { migrateLocalDataToFirestore } from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import PrimaryButton from '../components/ui/PrimaryButton';
import { useBanner } from '../context/BannerContext';

const ERROR_MESSAGES = {
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/wrong-password': 'Invalid credentials.',
  'auth/invalid-credential': 'Invalid credentials.',
  'auth/invalid-email': 'Please enter a valid email.',
  'auth/user-not-found': 'No account found for this email.',
  'auth/weak-password': 'Password must be at least 6 characters.',
};

export default function LoginScreen({ navigation }) {
  const showBanner = useBanner();
  const pendingAction = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await migrateLocalDataToFirestore();
        showBanner(pendingAction.current === 'register' ? 'Account created!' : 'Welcome back!');
        navigation.replace('Main');
      }
    });
    return unsubscribe;
  }, [navigation]);

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Enter email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (isRegister) {
        pendingAction.current = 'register';
        await registerUser(email.trim(), password);
      } else {
        pendingAction.current = 'login';
        await loginUser(email.trim(), password);
      }
    } catch (e) {
      setLoading(false);
      setError(ERROR_MESSAGES[e.code] ?? e.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>Wellness Platform</Text>
      <Text style={styles.title}>Health Compass</Text>
      <Text style={styles.subtitle}>Know your patterns. Share the story.</Text>

      <View style={styles.panel}>
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholderTextColor={colors.textMuted}
        />

        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton
          title={loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
          onPress={handleSubmit}
          disabled={loading}
        />

        <Text
          style={styles.switch}
          onPress={() => {
            setIsRegister(!isRegister);
            setError('');
          }}
        >
          {isRegister
            ? 'Already have an account? Login'
            : 'New user? Register'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  kicker: {
    textAlign: 'center',
    color: colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 1.6,
    fontSize: type.label,
    fontWeight: '700',
  },
  title: {
    fontSize: type.title,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: colors.textMuted,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  input: {
    backgroundColor: '#ffffff',
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  switch: {
    textAlign: 'center',
    marginTop: spacing.md,
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: type.label,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});

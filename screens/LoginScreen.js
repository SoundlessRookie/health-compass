import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';
import {
  registerUser,
  loginUser,
  isLoggedIn,
} from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import PrimaryButton from '../components/ui/PrimaryButton';

export default function LoginScreen({ navigation }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      if (await isLoggedIn()) {
        navigation.replace('Main');
      }
    };
    checkSession();
  }, [navigation]);

  const handleSubmit = async () => {
    if (!name || !password) {
      setError('Enter name and password.');
      return;
    }

    setLoading(true);
    setError('');

    if (isRegister) {
      const success = await registerUser(name.trim(), password);

      if (!success) {
        setLoading(false);
        setError('Username already exists.');
        return;
      }

      await loginUser(name.trim(), password);
      navigation.replace('Main');
      return;
    }

    const success = await loginUser(name.trim(), password);
    setLoading(false);

    if (success) navigation.replace('Main');
    else setError('Invalid credentials.');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>Wellness Platform</Text>
      <Text style={styles.title}>Health Compass</Text>
      <Text style={styles.subtitle}>Know your patterns. Share the story.</Text>

      <View style={styles.panel}>
        <TextInput
          placeholder="Name"
          value={name}
          onChangeText={setName}
          style={styles.input}
          autoCapitalize="none"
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

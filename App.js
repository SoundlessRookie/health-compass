import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { applyColorScheme, colors } from './theme/tokens';
import { getThemeScheme } from './storage/storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// NOTE: We intentionally do NOT top-level import AppNavigator or any screen.
// StyleSheet.create captures `colors` at module-load time, so every screen
// module must be loaded AFTER applyColorScheme() runs with the user's saved
// scheme. We lazy-require the navigator inside the boot effect below.

export default function App() {
  const [AppNavigator, setAppNavigator] = useState(null);
  const [scheme, setScheme] = useState('light');

  useEffect(() => {
    (async () => {
      try {
        const saved = await getThemeScheme();
        applyColorScheme(saved);
        setScheme(saved);
      } catch {
        applyColorScheme('light');
      }
      // Deferred require so the screens' StyleSheet.create calls see the
      // already-applied palette. Do not move this above applyColorScheme.
      // eslint-disable-next-line global-require
      const mod = require('./navigation/AppNavigator');
      setAppNavigator(() => mod.default);
    })();
  }, []);

  if (!AppNavigator) {
    return (
      <SafeAreaProvider>
        <View
          style={[
            styles.splash,
            { backgroundColor: colors.background },
          ]}
        >
          <ActivityIndicator color={colors.primary} />
        </View>
      </SafeAreaProvider>
    );
  }

  const navTheme =
    scheme === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
            notification: colors.primary,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.surface,
            text: colors.text,
            border: colors.border,
            notification: colors.primary,
          },
        };

  const content = (
    <NavigationContainer theme={navTheme}>
      <AppNavigator />
    </NavigationContainer>
  );

  if (Platform.OS === 'web') {
    return (
      <SafeAreaProvider>
        <View style={[styles.webOuter, { backgroundColor: colors.background }]}>
          <View style={[styles.webFrame, { backgroundColor: colors.background }]}>
            {content}
          </View>
        </View>
      </SafeAreaProvider>
    );
  }

  return <SafeAreaProvider>{content}</SafeAreaProvider>;
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webOuter: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.background,
    minHeight: '100%',
  },
  webFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 760,
    backgroundColor: colors.background,
  },
});

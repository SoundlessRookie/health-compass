import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import AppNavigator from './navigation/AppNavigator';
import { BannerProvider } from './context/BannerContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <BannerProvider>
          <AppNavigator />
        </BannerProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

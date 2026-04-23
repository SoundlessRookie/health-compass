import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from '../screens/LoginScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import DashboardScreen from '../screens/DashboardScreen';
import CheckInScreen from '../screens/CheckInScreen';
import ProfileScreen from '../screens/ProfileScreen';
import JournalScreen from '../screens/JournalScreen';
import CrisisSupportScreen from '../screens/CrisisSupportScreen';
import PracticesScreen from '../screens/PracticesScreen';
import BreathingScreen from '../screens/practices/BreathingScreen';
import GroundingScreen from '../screens/practices/GroundingScreen';
import ThoughtRecordScreen from '../screens/practices/ThoughtRecordScreen';
import CognitiveDistortionsScreen from '../screens/practices/CognitiveDistortionsScreen';
import CoachScreen from '../screens/CoachScreen';
import { colors, type } from '../theme/tokens';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ICONS = {
  Home: { filled: 'home', outline: 'home-outline' },
  Practices: { filled: 'leaf', outline: 'leaf-outline' },
  Journal: { filled: 'book', outline: 'book-outline' },
  Support: { filled: 'medkit', outline: 'medkit-outline' },
  Profile: { filled: 'person', outline: 'person-outline' },
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: type.caption,
          fontWeight: '600',
          letterSpacing: 0.3,
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          elevation: 0,
          shadowOpacity: 0,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        },
        tabBarIcon: ({ color, focused, size }) => {
          const pair = ICONS[route.name] || { filled: 'ellipse', outline: 'ellipse-outline' };
          return (
            <Ionicons
              name={focused ? pair.filled : pair.outline}
              size={size ?? 22}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Practices" component={PracticesScreen} />
      <Tab.Screen name="Journal" component={JournalScreen} />
      <Tab.Screen name="Support" component={CrisisSupportScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Main" component={Tabs} />
      <Stack.Screen
        name="CheckIn"
        component={CheckInScreen}
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="Breathing" component={BreathingScreen} />
      <Stack.Screen name="Grounding" component={GroundingScreen} />
      <Stack.Screen name="ThoughtRecord" component={ThoughtRecordScreen} />
      <Stack.Screen
        name="CognitiveDistortions"
        component={CognitiveDistortionsScreen}
      />
      <Stack.Screen name="Coach" component={CoachScreen} />
    </Stack.Navigator>
  );
}

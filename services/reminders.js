import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  getReminderSettings,
  setReminderSettings,
} from '../storage/storage';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const isValidReminderTime = (time) => TIME_REGEX.test(time);

const parseTime = (time) => {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
};

export const saveReminderTimePreference = async (time) => {
  const current = await getReminderSettings();
  await setReminderSettings({ ...current, time });
};

export const disableDailyReminder = async () => {
  const current = await getReminderSettings();

  if (Platform.OS !== 'web' && current.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(
      current.notificationId
    );
  }

  await setReminderSettings({
    enabled: false,
    time: current.time,
    notificationId: null,
  });
};

export const scheduleDailyReminder = async (time) => {
  if (!isValidReminderTime(time)) {
    throw new Error('Time must be in HH:MM (24-hour) format.');
  }

  if (Platform.OS === 'web') {
    await setReminderSettings({ enabled: true, time, notificationId: null });
    return;
  }

  const permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error('Notification permission not granted.');
  }

  const current = await getReminderSettings();
  if (current.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(
      current.notificationId
    );
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily-reminders', {
      name: 'Daily Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 200, 250],
      lightColor: '#4a90e2',
    });
  }

  const { hour, minute } = parseTime(time);

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Health Compass',
      body: 'Time for your daily wellness check-in.',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === 'android' ? 'daily-reminders' : undefined,
    },
  });

  await setReminderSettings({
    enabled: true,
    time,
    notificationId,
  });
};

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';

import { getUserName, getEntries } from '../storage/storage';

export default function DashboardScreen({ navigation }) {
  const [name, setName] = useState('');
  const [entries, setEntries] = useState([]);

  const screenWidth = Dimensions.get('window').width;

  const loadData = async () => {
    const username = await getUserName();
    const storedEntries = await getEntries();

    setName(username);
    setEntries(storedEntries.slice().reverse());
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const deleteEntry = async (index) => {
    const username = await getUserName();
    const originalEntries = await getEntries();
    const originalIndex = originalEntries.length - 1 - index;

    originalEntries.splice(originalIndex, 1);

    const key = `@entries_${username}`;
    await AsyncStorage.setItem(key, JSON.stringify(originalEntries));

    loadData();
  };

  const stressData = entries.map(e => e.stress);

  const moodCounts = {};
  entries.forEach(e => {
    moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={true}
    >
      <Text style={styles.logo}>Health Compass</Text>
      <Text style={styles.welcome}>Welcome back, {name}</Text>

      <TouchableOpacity
        style={styles.checkInButton}
        onPress={() => navigation.navigate('CheckIn')}
      >
        <Text style={styles.checkInText}>Daily Check-In</Text>
      </TouchableOpacity>

      <View style={styles.quoteCard}>
        <Text style={styles.quote}>
          “Small daily check-ins create big life changes.”
        </Text>
      </View>

      {/* Mood Summary */}
      {entries.length > 0 && (
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Mood Summary</Text>
          {Object.keys(moodCounts).map((mood) => (
            <Text key={mood}>
              {mood} x {moodCounts[mood]}
            </Text>
          ))}
        </View>
      )}

      {/* Chart */}
      {stressData.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Stress Trend</Text>

          <LineChart
            data={{
              labels: stressData.map((_, i) => i + 1),
              datasets: [{ data: stressData }],
            }}
            width={screenWidth - 40}
            height={180}
            chartConfig={{
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              color: () => '#4a90e2',
              labelColor: () => '#666',
            }}
            style={styles.chart}
          />
        </>
      )}

      <Text style={styles.sectionTitle}>Your Check-Ins</Text>

      {entries.length === 0 && (
        <Text style={styles.empty}>
          No check-ins yet.
          {"\n"}Start your wellness journey today.
        </Text>
      )}

      {entries.map((item, index) => (
        <View key={index} style={styles.card}>
          <Text style={styles.mood}>{item.mood}</Text>

          <Text
            style={[
              styles.text,
              {
                color:
                  item.stress <= 3
                    ? 'green'
                    : item.stress <= 6
                    ? '#e67e22'
                    : '#e74c3c',
              },
            ]}
          >
            Stress: {item.stress}/10
          </Text>

          <Text style={styles.date}>
            {item.date} • {item.time}
          </Text>

          <Text
            style={styles.delete}
            onPress={() => deleteEntry(index)}
          >
            Delete
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef3f6',
    padding: 20,
  },
  logo: {
    fontSize: 14,
    letterSpacing: 1,
    color: '#4a90e2',
    marginBottom: 6,
    fontWeight: '600',
  },
  welcome: {
    fontSize: 22,
    marginBottom: 18,
    fontWeight: '600',
  },
  checkInButton: {
    backgroundColor: '#4a90e2',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  checkInText: {
    color: '#fff',
    fontSize: 16,
  },
  quoteCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginTop: 15,
  },
  quote: {
    fontStyle: 'italic',
    color: '#555',
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 18,
  },
  chart: {
    marginTop: 8,
    borderRadius: 16,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginTop: 10,
  },
  mood: {
    fontSize: 26,
  },
  text: {
    fontSize: 14,
  },
  date: {
    color: '#777',
    marginTop: 4,
  },
  delete: {
    marginTop: 10,
    color: '#e74c3c',
    fontSize: 13,
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    color: '#777',
  },
});

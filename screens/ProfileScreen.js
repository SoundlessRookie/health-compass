import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { getUserName, logoutUser, getEntries } from '../storage/storage';

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('');
  const [count, setCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      setName(await getUserName());
      const entries = await getEntries();
      setCount(entries.length);
    };
    load();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{name?.charAt(0)}</Text>
      </View>

      <Text style={styles.name}>{name}</Text>
      <Text style={styles.subtitle}>Wellness Explorer</Text>

      <View style={styles.statCard}>
        <Text style={styles.statNumber}>{count}</Text>
        <Text style={styles.statLabel}>Total Check-Ins</Text>
      </View>

      <Button
        title="Logout"
        onPress={async () => {
          await logoutUser();
          navigation.replace('Login');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eef3f6',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#4a90e2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  initial: { color: '#fff', fontSize: 36 },
  name: { fontSize: 24, fontWeight: '600' },
  subtitle: { color: '#666', marginBottom: 20 },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    alignItems: 'center',
    width: 200,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '600',
  },
  statLabel: {
    color: '#666',
  },
});

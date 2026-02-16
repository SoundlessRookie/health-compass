import React, { useState } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  Pressable,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { saveEntry } from '../storage/storage';

export default function CheckInScreen({ navigation }) {
  const [mood, setMood] = useState('');
  const [stress, setStress] = useState(5);

  const handleSave = async () => {
    if (!mood) return;

    const entry = {
      mood,
      stress,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

    

    await saveEntry(entry);
    navigation.goBack();
  };

  const moods = ['😊','😐','😢','😡','😴'];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>How are you feeling?</Text>

      <View style={styles.row}>
        {moods.map((emoji) => (
          <Pressable
            key={emoji}
            onPress={() => setMood(emoji)}
            style={[
              styles.emoji,
              mood === emoji && styles.selected,
            ]}
          >
            <Text style={styles.emojiText}>{emoji}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Stress Level: {stress}</Text>

      <Slider
        style={{ width: '100%', height: 40 }}
        minimumValue={1}
        maximumValue={10}
        step={1}
        value={stress}
        onValueChange={setStress}
      />

      <Button title="Save Entry" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, textAlign: 'center', marginBottom: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  emoji: {
    padding: 10,
    borderRadius: 12,
  },
  selected: {
    backgroundColor: '#ddd',
  },
  emojiText: {
    fontSize: 32,
  },
  label: {
    textAlign: 'center',
    marginBottom: 10,
    fontSize: 16,
  },
});

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
} from 'react-native';
import {
  getJournalEntries,
  saveJournalEntry,
} from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import Card from '../components/ui/Card';
import PrimaryButton from '../components/ui/PrimaryButton';
import EmptyState from '../components/ui/EmptyState';
import { useBanner } from '../context/BannerContext';

export default function JournalScreen({ navigation }) {
  const showBanner = useBanner();
  const [content, setContent] = useState('');
  const [entries, setEntries] = useState([]);

  const load = async () => {
    setEntries(await getJournalEntries());
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', load);
    return unsubscribe;
  }, [navigation]);

  const handleSave = async () => {
    if (!content.trim()) return;
    // ##Functional requirement 7: standalone journaling feature per user.
    await saveJournalEntry(content);
    showBanner('Journal entry saved.');
    setContent('');
    load();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Journal</Text>
      <Text style={styles.subtitle}>Capture a daily reflection</Text>

      <Card>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Write today's reflection..."
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          style={styles.input}
        />
        <PrimaryButton title="Save Journal Entry" onPress={handleSave} />
      </Card>

      <Text style={styles.section}>Previous Entries</Text>

      {entries.length === 0 ? (
        <EmptyState
          title="No journal entries yet"
          subtitle="Write your first reflection today."
        />
      ) : (
        entries.map((entry) => (
          <Card key={entry.id} style={styles.entryCard}>
            <Text style={styles.date}>{entry.dateKey}</Text>
            <Text style={styles.entryText}>{entry.content}</Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  title: {
    marginTop: spacing.lg,
    fontSize: type.title,
    color: colors.text,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.primaryDark,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: type.label,
    fontWeight: '700',
  },
  input: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: '#ffffff',
    padding: spacing.sm,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  section: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    color: colors.text,
    fontSize: type.body,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  entryCard: {
    marginBottom: spacing.sm,
  },
  date: {
    color: colors.textMuted,
    fontSize: type.label,
    marginBottom: spacing.xs,
  },
  entryText: {
    color: colors.text,
  },
});

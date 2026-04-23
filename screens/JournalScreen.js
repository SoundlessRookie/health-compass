import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getJournalEntries, saveJournalEntry } from '../storage/storage';
import { generateJournalPrompt, CoachError } from '../services/coach';
import { colors, radius, spacing, type } from '../theme/tokens';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Section from '../components/ui/Section';

const formatDateKey = (dateKey) => {
  const d = new Date(dateKey);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export default function JournalScreen({ navigation }) {
  const [content, setContent] = useState('');
  const [entries, setEntries] = useState([]);
  const [prompt, setPrompt] = useState(null);
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptError, setPromptError] = useState(null);

  const load = async () => {
    setEntries(await getJournalEntries());
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  const handleSave = async () => {
    if (!content.trim()) return;
    await saveJournalEntry(content);
    setContent('');
    setPrompt(null);
    load();
  };

  const handleGetPrompt = async () => {
    setPromptError(null);
    setPromptLoading(true);
    try {
      const text = await generateJournalPrompt();
      setPrompt(text);
    } catch (e) {
      const kind = e instanceof CoachError ? e.kind : 'unknown';
      setPromptError(
        kind === 'missing_key'
          ? 'Add your Anthropic API key to .env to use prompts.'
          : e.message || "Couldn't fetch a prompt."
      );
    } finally {
      setPromptLoading(false);
    }
  };

  const usePromptAsSeed = () => {
    if (!prompt) return;
    setContent((c) => (c ? `${c}\n\n${prompt}\n` : `${prompt}\n\n`));
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.kicker}>Reflect</Text>
        <Text style={styles.title}>Journal</Text>

        <View style={styles.writeCard}>
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="What's on your mind today?"
            placeholderTextColor={colors.textMuted}
            multiline
            style={styles.input}
          />
        </View>

        {prompt ? (
          <View style={styles.promptCard}>
            <View style={styles.promptHead}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={styles.promptLabel}>Prompt</Text>
            </View>
            <Text style={styles.promptText}>{prompt}</Text>
            <View style={styles.promptActions}>
              <Pressable onPress={handleGetPrompt} disabled={promptLoading}>
                <Text style={styles.promptLink}>Get another</Text>
              </Pressable>
              <Pressable onPress={usePromptAsSeed}>
                <Text style={styles.promptLink}>Use this prompt</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={handleGetPrompt}
            disabled={promptLoading}
            style={styles.promptPill}
          >
            {promptLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="sparkles" size={14} color={colors.primary} />
            )}
            <Text style={styles.promptPillText}>
              {promptLoading ? 'Fetching…' : 'Need a prompt?'}
            </Text>
          </Pressable>
        )}
        {promptError ? (
          <Text style={styles.promptError}>{promptError}</Text>
        ) : null}

        <Button
          title="Save entry"
          onPress={handleSave}
          disabled={!content.trim()}
          style={styles.saveBtn}
        />

        <Section title="Previous entries">
          {entries.length === 0 ? (
            <EmptyState
              icon="book-outline"
              title="Nothing here yet"
              subtitle="Your first reflection will appear here. Journaling a few sentences a day is linked to lower stress and better sleep."
            />
          ) : (
            entries.map((entry, idx) => (
              <View
                key={entry.id}
                style={[
                  styles.entry,
                  idx < entries.length - 1 && styles.entryDivider,
                ]}
              >
                <Text style={styles.entryDate}>{formatDateKey(entry.dateKey)}</Text>
                <Text style={styles.entryContent}>{entry.content}</Text>
              </View>
            ))
          )}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  kicker: {
    fontSize: type.label,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  title: {
    marginTop: spacing.xs,
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: spacing.xl,
  },
  writeCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  input: {
    minHeight: 160,
    fontSize: type.body,
    color: colors.text,
    textAlignVertical: 'top',
    lineHeight: 22,
  },
  saveBtn: { marginTop: spacing.md },
  promptPill: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promptPillText: {
    fontSize: type.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  promptCard: {
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promptHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  promptLabel: {
    fontSize: type.label,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  promptText: {
    fontSize: type.body,
    color: colors.text,
    lineHeight: 22,
  },
  promptActions: {
    marginTop: spacing.md,
    flexDirection: 'row',
    gap: spacing.lg,
  },
  promptLink: {
    fontSize: type.bodySmall,
    color: colors.primary,
    fontWeight: '700',
  },
  promptError: {
    marginTop: spacing.sm,
    fontSize: type.bodySmall,
    color: colors.danger ?? '#C0392B',
  },
  entry: { paddingVertical: spacing.lg },
  entryDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  entryDate: {
    fontSize: type.caption,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  entryContent: {
    fontSize: type.body,
    color: colors.text,
    lineHeight: 22,
  },
});

import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import {
  getJournalEntries,
  saveJournalEntry,
  deleteJournalEntryById,
  updateJournalEntryById,
} from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import Card from '../components/ui/Card';
import PrimaryButton from '../components/ui/PrimaryButton';
import EmptyState from '../components/ui/EmptyState';
import { useBanner } from '../context/BannerContext';

const PAGE_SIZE = 10;

export default function JournalScreen({ navigation }) {
  const showBanner = useBanner();
  const [content, setContent] = useState('');
  const [entries, setEntries] = useState([]);
  const [page, setPage] = useState(0);

  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [editContent, setEditContent] = useState('');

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
    setPage(0);
    load();
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setEditContent(entry.content);
  };

  const confirmEdit = async () => {
    if (!editContent.trim()) return;
    await updateJournalEntryById(editingEntry.id, editContent);
    setEditingEntry(null);
    showBanner('Journal entry updated.');
    load();
  };

  const confirmDelete = async () => {
    await deleteJournalEntryById(pendingDeleteId);
    setPendingDeleteId(null);
    showBanner('Journal entry deleted.');
    load();
  };

  const totalPages = Math.ceil(entries.length / PAGE_SIZE);
  const pageEntries = entries.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const groupedEntries = useMemo(() => {
    const groups = [];
    const map = {};
    for (const entry of pageEntries) {
      if (!map[entry.dateKey]) {
        map[entry.dateKey] = [];
        groups.push({ dateKey: entry.dateKey, entries: map[entry.dateKey] });
      }
      map[entry.dateKey].push(entry);
    }
    return groups;
  }, [pageEntries]);

  return (
    <>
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
          <>
            {groupedEntries.map((group) => (
              <View key={group.dateKey}>
                <Text style={styles.dateHeader}>{group.dateKey}</Text>
                {group.entries.map((entry) => (
                  <Card key={entry.id} style={styles.entryCard}>
                    {entry.time && <Text style={styles.time}>{entry.time}</Text>}
                    <Text style={styles.entryText}>{entry.content}</Text>
                    {!!entry.editedAt && (
                      <Text style={styles.editedTag}>
                        Edited {new Date(entry.editedAt).toLocaleString([], {
                          month: 'short', day: 'numeric', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </Text>
                    )}
                    <View style={styles.entryActions}>
                      <Pressable
                        onPress={() => openEdit(entry)}
                        style={styles.editBtn}
                      >
                        <Text style={styles.editText}>Edit</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setPendingDeleteId(entry.id)}
                        style={styles.deleteBtn}
                      >
                        <Text style={styles.deleteText}>Delete</Text>
                      </Pressable>
                    </View>
                  </Card>
                ))}
              </View>
            ))}

            {totalPages > 1 && (
              <View style={styles.pagination}>
                <PrimaryButton
                  title="Previous"
                  onPress={() => setPage((p) => p - 1)}
                  disabled={page === 0}
                  style={styles.pageBtn}
                />
                <Text style={styles.pageLabel}>
                  {page + 1} / {totalPages}
                </Text>
                <PrimaryButton
                  title="Next"
                  onPress={() => setPage((p) => p + 1)}
                  disabled={page >= totalPages - 1}
                  style={styles.pageBtn}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Delete confirmation modal */}
      <Modal transparent visible={!!pendingDeleteId} animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete entry?</Text>
            <Text style={styles.modalText}>
              This journal entry will be removed permanently.
            </Text>
            <View style={styles.modalActions}>
              <PrimaryButton
                title="Cancel"
                onPress={() => setPendingDeleteId(null)}
                style={styles.cancelBtn}
              />
              <PrimaryButton
                title="Delete"
                onPress={confirmDelete}
                style={styles.confirmDeleteBtn}
              />
            </View>
          </Card>
        </View>
      </Modal>

      {/* Edit modal */}
      <Modal transparent visible={!!editingEntry} animationType="fade">
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Entry</Text>
            <TextInput
              value={editContent}
              onChangeText={setEditContent}
              multiline
              textAlignVertical="top"
              style={styles.editInput}
              placeholderTextColor={colors.textMuted}
            />
            <View style={styles.modalActions}>
              <PrimaryButton
                title="Cancel"
                onPress={() => setEditingEntry(null)}
                style={styles.cancelBtn}
              />
              <PrimaryButton
                title="Save"
                onPress={confirmEdit}
                style={styles.saveBtn}
              />
            </View>
          </Card>
        </View>
      </Modal>
    </>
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
  dateHeader: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontSize: type.label,
    fontWeight: '700',
    color: colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  time: {
    color: colors.textMuted,
    fontSize: type.label,
    marginBottom: spacing.xs,
  },
  entryText: {
    color: colors.text,
  },
  editedTag: {
    marginTop: spacing.xs,
    fontSize: type.label,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  entryActions: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  editBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: '#ffe3db',
  },
  editText: {
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: type.label,
  },
  deleteBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: '#ffe4e4',
  },
  deleteText: {
    color: colors.danger,
    fontWeight: '700',
    fontSize: type.label,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  pageBtn: {
    flex: 1,
  },
  pageLabel: {
    flex: 1,
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: type.label,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#00000055',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
  },
  modalTitle: {
    fontSize: type.body,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  modalText: {
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: colors.primaryDark,
    opacity: 0.6,
  },
  saveBtn: {
    flex: 1,
  },
  confirmDeleteBtn: {
    flex: 1,
    backgroundColor: colors.danger,
  },
  editInput: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: '#ffffff',
    padding: spacing.sm,
    color: colors.text,
    marginBottom: spacing.sm,
  },
});

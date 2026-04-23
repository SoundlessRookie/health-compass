import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { colors, radius, spacing, type } from '../theme/tokens';
import {
  getUserProfile,
  getEntries,
  getUserName,
  getCoachConversation,
  saveCoachConversation,
  clearCoachConversation,
} from '../storage/storage';
import { sendToCoach, CoachError } from '../services/coach';
import { isCrisisMessage, CRISIS_BANNER_TEXT } from '../services/safety';

const GREETING = (name) =>
  `Hi${name ? ` ${name}` : ''} — I'm your in-app coach. Tell me what's on your mind, or pick a prompt below to get started. I'm here to listen.`;

const QUICK_PROMPTS = [
  "I'm feeling anxious right now.",
  "Help me reframe a negative thought.",
  "I had a hard day — can we talk?",
  "What's a small thing I can do to feel better?",
];

export default function CoachScreen({ navigation }) {
  const [messages, setMessages] = useState([]); // [{ role: 'user'|'assistant', content: string }]
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [entries, setEntries] = useState([]);
  const [crisisActive, setCrisisActive] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const scrollRef = useRef(null);

  const loadContext = useCallback(async () => {
    try {
      const profile = await getUserProfile();
      const username = await getUserName();
      const userEntries = await getEntries();
      const savedMessages = await getCoachConversation();
      setDisplayName(profile?.displayName || username || '');
      setEntries(userEntries || []);
      if (!hydrated) {
        setMessages(savedMessages);
        // re-raise the banner if earlier messages contained crisis language
        if (savedMessages.some((m) => m.role === 'user' && isCrisisMessage(m.content))) {
          setCrisisActive(true);
        }
        setHydrated(true);
      }
    } catch {
      // non-fatal — coach still works without context
    }
  }, [hydrated]);

  useFocusEffect(
    useCallback(() => {
      loadContext();
    }, [loadContext])
  );

  // Persist chat whenever it changes (after hydration so we don't wipe stored history on mount).
  useEffect(() => {
    if (!hydrated) return;
    saveCoachConversation(messages).catch(() => {
      // storage failure is non-fatal; next turn will retry
    });
  }, [messages, hydrated]);

  useEffect(() => {
    // auto-scroll when messages change
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd?.({ animated: true });
    });
  }, [messages, sending]);

  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;

    // Crisis detection runs locally and unconditionally — the banner shows up
    // even before Claude replies, so the user sees help immediately.
    if (isCrisisMessage(text)) {
      setCrisisActive(true);
    }

    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const { text: replyText } = await sendToCoach({
        messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        displayName,
        entries,
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: replyText }]);
    } catch (err) {
      const kind = err instanceof CoachError ? err.kind : 'unknown';
      const friendly =
        err?.message || "Something went wrong reaching the coach.";
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: friendly,
          error: true,
          kind,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const requestReset = () => {
    if (messages.length === 0) return;
    setShowResetConfirm(true);
  };

  const confirmReset = async () => {
    setMessages([]);
    setCrisisActive(false);
    setShowResetConfirm(false);
    try {
      await clearCoachConversation();
    } catch {
      // non-fatal — in-memory state is already cleared
    }
  };

  const goToSupport = () => {
    // Support is a tab inside the Main stack; navigate to the Main stack and
    // jump to the Support tab.
    navigation.navigate('Main', { screen: 'Support' });
  };

  const showIntro = messages.length === 0;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>AI Coach</Text>
          <Text style={styles.headerSubtitle}>Powered by Claude</Text>
        </View>
        <Pressable
          onPress={requestReset}
          disabled={messages.length === 0}
          style={[
            styles.newChatBtn,
            messages.length === 0 && styles.newChatBtnDisabled,
          ]}
        >
          <Ionicons
            name="add"
            size={16}
            color={messages.length === 0 ? colors.textMuted : colors.primary}
          />
          <Text
            style={[
              styles.newChatBtnText,
              messages.length === 0 && { color: colors.textMuted },
            ]}
          >
            New
          </Text>
        </Pressable>
      </View>

      {crisisActive && (
        <View style={styles.crisisBanner}>
          <Ionicons name="warning" size={18} color={colors.danger} />
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <Text style={styles.crisisTitle}>You're not alone</Text>
            <Text style={styles.crisisText}>{CRISIS_BANNER_TEXT}</Text>
            <View style={styles.crisisActions}>
              <Pressable onPress={goToSupport} style={styles.crisisBtnPrimary}>
                <Text style={styles.crisisBtnPrimaryText}>Open Support</Text>
              </Pressable>
              <Pressable
                onPress={() => setCrisisActive(false)}
                style={styles.crisisBtnGhost}
              >
                <Text style={styles.crisisBtnGhostText}>Dismiss</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chat}
          keyboardShouldPersistTaps="handled"
        >
          {showIntro ? (
            <View style={styles.introWrap}>
              <View style={styles.avatar}>
                <Ionicons name="sparkles" size={22} color={colors.primary} />
              </View>
              <Text style={styles.introText}>{GREETING(displayName)}</Text>
              <View style={styles.introNote}>
                <Ionicons
                  name="lock-closed-outline"
                  size={12}
                  color={colors.textMuted}
                />
                <Text style={styles.introNoteText}>
                  Your chat is saved on this device. Tap "New" anytime to delete it.
                </Text>
              </View>

              <View style={styles.promptsGrid}>
                {QUICK_PROMPTS.map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => handleSend(p)}
                    style={styles.promptChip}
                  >
                    <Text style={styles.promptText}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            messages.map((m, idx) => (
              <MessageBubble key={idx} message={m} />
            ))
          )}

          {sending && (
            <View style={styles.typingRow}>
              <View style={styles.avatarSmall}>
                <Ionicons name="sparkles" size={14} color={colors.primary} />
              </View>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.typingText}>Thinking…</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputBar}>
          <View style={styles.inputWrap}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Message your coach…"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              multiline
              editable={!sending}
            />
            <Pressable
              onPress={() => handleSend()}
              disabled={!input.trim() || sending}
              style={[
                styles.sendBtn,
                (!input.trim() || sending) && styles.sendBtnDisabled,
              ]}
            >
              <Ionicons name="arrow-up" size={18} color="#fff" />
            </Pressable>
          </View>
          <Text style={styles.disclaimer}>
            AI-generated guidance — not a substitute for professional care. In
            crisis? Open the Support tab.
          </Text>
        </View>
      </KeyboardAvoidingView>

      <Modal
        transparent
        visible={showResetConfirm}
        animationType="fade"
        onRequestClose={() => setShowResetConfirm(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Start a new conversation?</Text>
            <Text style={styles.modalText}>
              This deletes the current chat from your device. Your check-ins
              and journal are not affected.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowResetConfirm(false)}
                style={[styles.modalBtn, styles.modalBtnGhost]}
              >
                <Text style={styles.modalBtnGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={confirmReset}
                style={[styles.modalBtn, styles.modalBtnDanger]}
              >
                <Text style={styles.modalBtnDangerText}>Delete & start new</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  if (isUser) {
    return (
      <View style={[styles.row, { justifyContent: 'flex-end' }]}>
        <View style={[styles.bubble, styles.bubbleUser]}>
          <Text style={styles.textUser}>{message.content}</Text>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.row}>
      <View style={styles.avatarSmall}>
        <Ionicons name="sparkles" size={14} color={colors.primary} />
      </View>
      <View
        style={[
          styles.bubble,
          styles.bubbleAssistant,
          message.error && styles.bubbleError,
        ]}
      >
        <Text
          style={[styles.textAssistant, message.error && styles.textError]}
        >
          {message.content}
        </Text>
        {message.error && message.kind === 'missing_key' && (
          <Text style={styles.errorHint}>
            Open .env, paste your Anthropic API key after
            EXPO_PUBLIC_ANTHROPIC_API_KEY=, then restart the dev server.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  newChatBtnDisabled: {
    borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  newChatBtnText: {
    fontSize: type.caption,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.3,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: type.subtitle,
    fontWeight: '700',
    color: colors.text,
  },
  headerSubtitle: {
    marginTop: 2,
    fontSize: type.caption,
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  chat: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    flexGrow: 1,
  },
  crisisBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
  },
  crisisTitle: {
    fontSize: type.bodySmall,
    fontWeight: '700',
    color: colors.danger,
  },
  crisisText: {
    marginTop: 2,
    fontSize: type.bodySmall,
    color: colors.text,
    lineHeight: 18,
  },
  crisisActions: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  crisisBtnPrimary: {
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  crisisBtnPrimaryText: {
    color: '#fff',
    fontSize: type.caption,
    fontWeight: '700',
  },
  crisisBtnGhost: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  crisisBtnGhostText: {
    color: colors.danger,
    fontSize: type.caption,
    fontWeight: '600',
  },
  introWrap: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  introText: {
    fontSize: type.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  introNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  introNoteText: {
    fontSize: type.caption,
    color: colors.textMuted,
    letterSpacing: 0.2,
  },
  promptsGrid: {
    width: '100%',
    gap: spacing.sm,
  },
  promptChip: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  promptText: {
    fontSize: type.bodySmall,
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
  },
  avatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  bubble: {
    maxWidth: '80%',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
  },
  bubbleUser: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.xs,
  },
  bubbleAssistant: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.xs,
  },
  bubbleError: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
  },
  textUser: {
    color: '#fff',
    fontSize: type.body,
    lineHeight: 21,
  },
  textAssistant: {
    color: colors.text,
    fontSize: type.body,
    lineHeight: 21,
  },
  textError: {
    color: colors.danger,
  },
  errorHint: {
    marginTop: spacing.sm,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderBottomLeftRadius: radius.xs,
  },
  typingText: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  inputBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  input: {
    flex: 1,
    minHeight: 36,
    maxHeight: 120,
    fontSize: type.body,
    color: colors.text,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
    marginBottom: 2,
  },
  sendBtnDisabled: {
    backgroundColor: colors.borderStrong,
  },
  disclaimer: {
    marginTop: spacing.sm,
    fontSize: type.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  modalTitle: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.text,
  },
  modalText: {
    marginTop: spacing.sm,
    fontSize: type.body,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  modalActions: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  modalBtnGhost: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  modalBtnGhostText: {
    color: colors.text,
    fontSize: type.bodySmall,
    fontWeight: '600',
  },
  modalBtnDanger: {
    backgroundColor: colors.danger,
  },
  modalBtnDangerText: {
    color: '#fff',
    fontSize: type.bodySmall,
    fontWeight: '700',
  },
});

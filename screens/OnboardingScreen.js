import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { setOnboardingCompleted } from '../storage/storage';
import { colors, radius, spacing, type } from '../theme/tokens';
import Button from '../components/ui/Button';

// One-time welcome tour. Shown after first sign-in / registration.
// Keep copy short — users want to get into the app, not read a manual.

const SLIDES = [
  {
    key: 'welcome',
    icon: 'compass-outline',
    title: 'Welcome to Health Compass',
    body:
      'A private space to track how you feel, spot patterns, and practice small, evidence-based skills for mental wellness.',
  },
  {
    key: 'checkin',
    icon: 'clipboard-outline',
    title: 'Check in daily',
    body:
      'Log your mood, stress, energy, and sleep in under a minute. The dashboard turns those check-ins into trends you can actually see.',
  },
  {
    key: 'practices',
    icon: 'leaf-outline',
    title: 'Practice the skills',
    body:
      'Box Breathing, 5-4-3-2-1 Grounding, and Thought Records are always a tap away in the Practices tab when you need to reset.',
  },
  {
    key: 'coach',
    icon: 'chatbubbles-outline',
    title: 'Talk to the AI coach',
    body:
      'A warm, supportive coach powered by Claude. It\u2019s here to reflect with you — not to replace a therapist. Crisis resources live in the Support tab.',
  },
  {
    key: 'privacy',
    icon: 'shield-checkmark-outline',
    title: 'Your data stays with you',
    body:
      'Check-ins, journal entries, and chats are stored only on this device. You can export or delete everything anytime from Profile.',
  },
];

export default function OnboardingScreen({ navigation }) {
  const [index, setIndex] = useState(0);
  const listRef = useRef(null);
  // Measure once — this also handles the web-frame case (max width 760) so the
  // pager snaps correctly inside the centered column.
  const [width, setWidth] = useState(() => Dimensions.get('window').width);

  const isLast = index === SLIDES.length - 1;

  const finish = async () => {
    await setOnboardingCompleted(true);
    navigation.replace('Main');
  };

  const goNext = () => {
    if (isLast) {
      finish();
      return;
    }
    const next = index + 1;
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };

  const onMomentumScrollEnd = (e) => {
    if (!width) return;
    const nextIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    if (nextIndex !== index) setIndex(nextIndex);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.topRow}>
        <Text style={styles.kicker}>Quick tour</Text>
        {!isLast ? (
          <Pressable onPress={finish} hitSlop={8}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <View
        style={styles.pagerWrap}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 ? (
          <FlatList
            ref={listRef}
            data={SLIDES}
            keyExtractor={(s) => s.key}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onMomentumScrollEnd}
            renderItem={({ item }) => (
              <View style={[styles.slide, { width }]}>
                <View style={styles.iconWrap}>
                  <Ionicons name={item.icon} size={36} color={colors.primary} />
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.body}>{item.body}</Text>
              </View>
            )}
            getItemLayout={(_, i) => ({
              length: width,
              offset: width * i,
              index: i,
            })}
          />
        ) : null}
      </View>

      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === index && styles.dotActive]}
          />
        ))}
      </View>

      <View style={styles.footer}>
        <Button
          title={isLast ? "Let\u2019s go" : 'Next'}
          onPress={goNext}
          style={styles.nextBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  kicker: {
    fontSize: type.label,
    color: colors.primary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  skip: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  pagerWrap: {
    flex: 1,
    marginTop: spacing.xl,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: spacing.md,
    maxWidth: 360,
  },
  body: {
    fontSize: type.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 340,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.primary,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? spacing.md : spacing.xl,
  },
  nextBtn: {
    borderRadius: radius.pill,
  },
});

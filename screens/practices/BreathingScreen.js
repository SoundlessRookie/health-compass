import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, type } from '../../theme/tokens';
import Button from '../../components/ui/Button';

const PHASES = [
  { label: 'Inhale', target: 1, duration: 4000 },
  { label: 'Hold', target: 1, duration: 4000 },
  { label: 'Exhale', target: 0.55, duration: 4000 },
  { label: 'Hold', target: 0.55, duration: 4000 },
];
const TOTAL_CYCLES = 8;

export default function BreathingScreen({ navigation }) {
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [finished, setFinished] = useState(false);
  const scale = useRef(new Animated.Value(0.55)).current;
  const animRef = useRef(null);
  const timerRef = useRef(null);

  const stop = () => {
    if (animRef.current) animRef.current.stop();
    if (timerRef.current) clearTimeout(timerRef.current);
    animRef.current = null;
    timerRef.current = null;
  };

  const reset = () => {
    stop();
    setRunning(false);
    setFinished(false);
    setPhaseIndex(0);
    setCycle(1);
    Animated.timing(scale, {
      toValue: 0.55,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (!running || finished) return;

    const phase = PHASES[phaseIndex];
    animRef.current = Animated.timing(scale, {
      toValue: phase.target,
      duration: phase.duration,
      useNativeDriver: true,
    });
    animRef.current.start();

    timerRef.current = setTimeout(() => {
      const nextIndex = (phaseIndex + 1) % PHASES.length;
      if (nextIndex === 0) {
        if (cycle >= TOTAL_CYCLES) {
          setRunning(false);
          setFinished(true);
          return;
        }
        setCycle((c) => c + 1);
      }
      setPhaseIndex(nextIndex);
    }, phase.duration);

    return stop;
  }, [running, phaseIndex, cycle, finished]);

  const currentPhase = PHASES[phaseIndex];

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Box Breathing</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>Inhale 4s · Hold 4s · Exhale 4s · Hold 4s</Text>

        <View style={styles.stage}>
          <Animated.View
            style={[
              styles.circle,
              { transform: [{ scale }] },
            ]}
          />
          <View style={styles.stageCenter} pointerEvents="none">
            <Text style={styles.phaseLabel}>
              {finished ? 'Complete' : running ? currentPhase.label : 'Ready'}
            </Text>
            <Text style={styles.cycleLabel}>
              {finished
                ? `${TOTAL_CYCLES} of ${TOTAL_CYCLES} cycles`
                : `Cycle ${cycle} of ${TOTAL_CYCLES}`}
            </Text>
          </View>
        </View>

        <View style={styles.controls}>
          {!finished ? (
            <Button
              title={running ? 'Pause' : cycle === 1 && phaseIndex === 0 ? 'Start' : 'Resume'}
              onPress={() => setRunning((r) => !r)}
              fullWidth={false}
              style={{ minWidth: 140 }}
            />
          ) : (
            <Button
              title="Restart"
              onPress={reset}
              fullWidth={false}
              style={{ minWidth: 140 }}
            />
          )}
          <Button
            title="Reset"
            onPress={reset}
            variant="outline"
            fullWidth={false}
            style={{ minWidth: 100, marginLeft: spacing.md }}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.infoTitle}>Why it works</Text>
          <Text style={styles.infoBody}>
            Box breathing activates your parasympathetic nervous system, which
            slows your heart rate and signals your brain that you're safe. Used
            by athletes and first responders to stay calm under pressure.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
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
  backBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: type.subtitle,
    fontWeight: '600',
    color: colors.text,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  subtitle: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  stage: {
    width: 280,
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  circle: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  stageCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseLabel: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  cycleLabel: {
    marginTop: spacing.xs,
    fontSize: type.bodySmall,
    color: colors.textSecondary,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  info: {
    width: '100%',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoTitle: {
    fontSize: type.label,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  infoBody: {
    fontSize: type.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

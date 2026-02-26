import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Linking,
  Pressable,
  ScrollView,
} from 'react-native';
import { colors, spacing, type, radius } from '../theme/tokens';
import Card from '../components/ui/Card';

const resources = [
  {
    name: '988 Suicide & Crisis Lifeline',
    detail: 'Call or text 988 (24/7)',
    url: 'tel:988',
  },
  {
    name: 'Emergency Services',
    detail: 'Call 911 for immediate danger',
    url: 'tel:911',
  },
  {
    name: 'Crisis Text Line',
    detail: 'Text HOME to 741741',
    url: 'sms:741741',
  },
];

export default function CrisisSupportScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Crisis Support</Text>
      <Text style={styles.subtitle}>Immediate help resources</Text>

      {/* ##Functional requirement 13: dedicated crisis support access section. */}
      {resources.map((resource) => (
        <Card key={resource.name} style={styles.card}>
          <Text style={styles.name}>{resource.name}</Text>
          <Text style={styles.detail}>{resource.detail}</Text>
          <Pressable
            style={styles.button}
            onPress={() => Linking.openURL(resource.url)}
          >
            <Text style={styles.buttonText}>Open</Text>
          </Pressable>
        </Card>
      ))}

      <View style={styles.noticeBox}>
        <Text style={styles.noticeText}>
          If you are in immediate danger, call emergency services right now.
        </Text>
      </View>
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
  card: {
    marginBottom: spacing.sm,
  },
  name: {
    color: colors.text,
    fontWeight: '800',
    fontSize: type.body,
  },
  detail: {
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  buttonText: {
    color: '#fffaf3',
    fontWeight: '700',
  },
  noticeBox: {
    marginTop: spacing.sm,
    backgroundColor: '#ffe7e7',
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: '#ffcaca',
  },
  noticeText: {
    color: '#991b1b',
    fontWeight: '600',
  },
});

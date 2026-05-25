import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { parseCSV } from '@/lib/parser';
import { setSession, resetToDemo } from '@/lib/store';
import { colors, spacing, radius, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const [error, setError] = useState<string | null>(null);

  const handleDemo = () => {
    setError(null);
    resetToDemo();
    router.push('/dashboard');
  };

  const handleUpload = async () => {
    setError(null);
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', '.csv'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]) return;

      const asset = res.assets[0];
      let text: string;
      if (Platform.OS === 'web' && (asset as any).file) {
        text = await (asset as any).file.text();
      } else {
        const r = await fetch(asset.uri);
        text = await r.text();
      }

      const parsed = parseCSV(text);
      if (!parsed.ok) {
        setError(parsed.errors.join('\n'));
        return;
      }
      setSession({ source: 'upload', transactions: parsed.transactions });
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.hero}>Save 10–20% next month.</Text>
      <Text style={styles.sub}>
        Upload 30 days of spends and get personalised, data-backed savings tips.
      </Text>

      <Pressable
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        onPress={handleDemo}
      >
        <Text style={styles.primaryBtnText}>Use Demo Data</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
        onPress={handleUpload}
      >
        <Text style={styles.secondaryBtnText}>Upload CSV</Text>
      </Pressable>

      <Text style={styles.hint}>
        CSV columns: <Text style={styles.code}>Date, Merchant, Amount, Category</Text>
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
    justifyContent: 'center',
    maxWidth: 560,
    alignSelf: 'center',
    width: '100%',
  },
  hero: { ...typography.display, color: colors.text },
  sub: { ...typography.body, color: colors.textMuted, marginBottom: spacing.md },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  primaryBtnText: { ...typography.heading, color: '#FFFFFF' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  secondaryBtnText: { ...typography.heading, color: colors.text },
  pressed: { opacity: 0.85 },
  hint: { ...typography.caption, color: colors.textSubtle, textAlign: 'center' },
  code: { color: colors.textMuted, fontFamily: Platform.select({ default: 'monospace' }) },
  error: {
    ...typography.caption,
    color: colors.danger,
    backgroundColor: 'rgba(239,68,68,0.1)',
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
});

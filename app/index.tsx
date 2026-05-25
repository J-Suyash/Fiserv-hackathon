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
  const [loading, setLoading] = useState(false);

  const handleDemo = () => {
    setError(null);
    resetToDemo();
    router.push('/dashboard');
  };

  const handleUpload = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', '.csv'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]) { setLoading(false); return; }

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
        setLoading(false);
        return;
      }
      if (parsed.transactions.length < 2) {
        setError('CSV needs at least 2 valid transactions to analyse.');
        setLoading(false);
        return;
      }
      setSession({ source: 'upload', transactions: parsed.transactions, budgets: null });
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.heroSection}>
        <Text style={styles.brand}>💸 Spend Smart</Text>
        <Text style={styles.hero}>Save 10–20%</Text>
        <Text style={styles.hero}>next month.</Text>
      </View>
      <Text style={styles.sub}>
        Upload 30 days of spends and get personalised, data-backed savings tips — or try the demo dataset.
      </Text>

      <Pressable
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        onPress={handleDemo}
      >
        <Text style={styles.primaryBtnText}>Use Demo Data</Text>
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable
        style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed, loading && styles.disabled]}
        onPress={handleUpload}
        disabled={loading}
      >
        <Text style={styles.secondaryBtnText}>
          {loading ? 'Processing…' : 'Upload CSV'}
        </Text>
      </Pressable>

      <View style={styles.hintBox}>
        <Text style={styles.hint}>
          CSV columns: <Text style={styles.code}>Date, Merchant, Amount, Category</Text>
        </Text>
        <Text style={styles.hintSub}>
          Date: YYYY-MM-DD · Categories: Food, Travel, Subscriptions, Shopping, Utilities
        </Text>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Could not process file</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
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
  heroSection: { gap: 0 },
  brand: { ...typography.caption, color: colors.primary, letterSpacing: 1.5, fontWeight: '700', marginBottom: spacing.xs },
  hero: { ...typography.display, color: colors.text },
  sub: { ...typography.body, color: colors.textMuted, lineHeight: 22, marginBottom: spacing.md },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  primaryBtnText: { ...typography.heading, color: '#FFFFFF' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { ...typography.caption, color: colors.textSubtle },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  secondaryBtnText: { ...typography.heading, color: colors.primary },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  hintBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { ...typography.caption, color: colors.textMuted },
  hintSub: { ...typography.caption, color: colors.textSubtle, fontSize: 11 },
  code: { color: colors.primary, fontFamily: Platform.select({ default: 'monospace' }), fontWeight: '600' },
  errorBox: {
    backgroundColor: '#FFF5F5',
    borderLeftWidth: 4,
    borderLeftColor: colors.negative,
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  errorTitle: { ...typography.heading, color: colors.negative },
  errorText: { ...typography.caption, color: colors.textMuted },
});
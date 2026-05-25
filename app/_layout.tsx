import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { colors } from '@/theme/tokens';

const SUPPRESSED_WARNINGS = [
  'React does not recognize the `accessibilityHint`',
  'React does not recognize the `accessibilityLabel`',
  'React does not recognize the `accessibilityRole`',
  'React does not recognize the `accessibilityState`',
];

export default function RootLayout() {
  useEffect(() => {
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      const msg = typeof args[0] === 'string' ? args[0] : '';
      if (SUPPRESSED_WARNINGS.some((w) => msg.includes(w))) return;
      originalError.call(console, ...args);
    };
    return () => { console.error = originalError; };
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
          headerTintColor: colors.primary,
          contentStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Spend Smart', headerShown: false }} />
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="insights" options={{ title: 'Insights' }} />
        <Stack.Screen name="transactions" options={{ title: 'Transactions' }} />
        <Stack.Screen name="simulator" options={{ title: 'What-If Simulator' }} />
      </Stack>
    </>
  );
}
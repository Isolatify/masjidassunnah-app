import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import {
  ReemKufi_400Regular,
  ReemKufi_500Medium,
} from '@expo-google-fonts/reem-kufi';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Onboarding } from '@/components/onboarding/Onboarding';
import { AppSplash } from '@/components/ui/AppSplash';
import { SettingsProvider, useSettings } from '@/providers/SettingsProvider';
import { ThemeProvider, useAppTheme } from '@/providers/ThemeProvider';
import { primeDailyHadith } from '@/services/hadithService';
import { syncNotifications } from '@/services/notificationService';
import { syncHomeWidgets } from '@/services/widgetService';
import { useSilentMosque } from '@/hooks/useSilentMosque';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** How long the branded splash stays up at minimum. */
const SPLASH_MIN_MS = 1_500;

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    ReemKufi_400Regular,
    ReemKufi_500Medium,
  });

  return (
    <SettingsProvider>
      <ThemeProvider>
        <AppShell fontsReady={fontsLoaded || Boolean(fontError)} />
      </ThemeProvider>
    </SettingsProvider>
  );
}

function AppShell({ fontsReady }: { fontsReady: boolean }) {
  const { settings, ready, updateSettings } = useSettings();
  const { colors, isDark } = useAppTheme();
  useSilentMosque();
  const [splashGone, setSplashGone] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!startedAt.current) startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!fontsReady || !ready) return;
    SplashScreen.hideAsync().catch(() => undefined);
    const elapsed = Date.now() - (startedAt.current || Date.now());
    const wait = Math.max(0, SPLASH_MIN_MS - elapsed);
    const timer = setTimeout(() => setSplashGone(true), wait);
    return () => clearTimeout(timer);
  }, [fontsReady, ready]);

  // Screen orientation follows the Appearance setting.
  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    const lock = async () => {
      try {
        if (settings.orientation === 'portrait') {
          await ScreenOrientation.lockAsync(
            ScreenOrientation.OrientationLock.PORTRAIT_UP,
          );
        } else if (settings.orientation === 'landscape') {
          await ScreenOrientation.lockAsync(
            ScreenOrientation.OrientationLock.LANDSCAPE,
          );
        } else {
          await ScreenOrientation.unlockAsync();
        }
      } catch {
        // Orientation locking is best-effort (some devices ignore it).
      }
    };
    lock();
  }, [ready, settings.orientation]);

  // The home card needs the hadith before the first paint.
  useEffect(() => {
    if (!ready) return;
    primeDailyHadith().catch(() => undefined);
  }, [ready]);

  // Reminders cover the next five days, so refresh them on each launch.
  useEffect(() => {
    if (!ready) return;
    syncNotifications(settings).catch(() => undefined);
    // Runs once per launch, after stored preferences load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Keep the real home-screen widgets on the current timetable and language.
  useEffect(() => {
    if (!ready || Platform.OS === 'web') return;
    syncHomeWidgets(true).catch(() => undefined);
    const timer = setInterval(() => {
      syncHomeWidgets().catch(() => undefined);
    }, 60_000);
    return () => clearInterval(timer);
  }, [ready, settings.language]);

  if (!fontsReady || !ready) {
    return <AppSplash visible />;
  }

  const app = settings.onboarded ? (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="event/[id]" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="about" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="privacy" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="widgets" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="hadith" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="settings/profile" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="settings/appearance" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="settings/notifications" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="settings/prayer" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="settings/silent-mosque" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="settings/about-app" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen
        name="qibla"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
    </Stack>
  ) : (
    <Onboarding onDone={() => updateSettings({ onboarded: true })} />
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={settings.onboarded ? (isDark ? 'light' : 'dark') : 'light'} />
      {app}
      {!splashGone ? <AppSplash visible={!splashGone} /> : null}
    </GestureHandlerRootView>
  );
}

import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  ChevronRight,
  Languages,
  MapPin,
  MoonStar,
  ShieldCheck,
  Sparkles,
  VolumeX,
} from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { LANGUAGES } from '@/constants/i18n';
import { SITE } from '@/constants/config';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import {
  ensureNotificationPermission,
  syncNotifications,
} from '@/services/notificationService';
import type { AppLanguage } from '@/types';

const STEPS = 8;

type PermissionState = 'idle' | 'granted' | 'denied';

export function Onboarding({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { settings, updateSettings } = useSettings();
  const [step, setStep] = useState(0);
  const [location, setLocation] = useState<PermissionState>('idle');
  const [notifications, setNotifications] = useState<PermissionState>('idle');
  const [busy, setBusy] = useState<'location' | 'notifications' | null>(null);
  const [firstName, setFirstName] = useState(settings.firstName);
  const [lastName, setLastName] = useState(settings.lastName);
  const fade = useRef(new Animated.Value(1)).current;

  const go = (next: number) => {
    Animated.timing(fade, {
      toValue: 0,
      duration: 110,
      useNativeDriver: true,
    }).start(() => {
      setStep(Math.max(0, Math.min(STEPS - 1, next)));
      Animated.timing(fade, {
        toValue: 1,
        duration: 190,
        useNativeDriver: true,
      }).start();
    });
  };

  const askLocation = async () => {
    setBusy('location');
    try {
      const result = await Location.requestForegroundPermissionsAsync();
      setLocation(result.status === 'granted' ? 'granted' : 'denied');
    } catch {
      setLocation('denied');
    } finally {
      setBusy(null);
    }
  };

  const askNotifications = async () => {
    setBusy('notifications');
    try {
      const granted = await ensureNotificationPermission();
      setNotifications(granted ? 'granted' : 'denied');
      if (granted) {
        updateSettings({ prayerReminders: true, iqamahReminders: true });
        syncNotifications({
          ...settings,
          prayerReminders: true,
          iqamahReminders: true,
        }).catch(() => undefined);
      }
    } catch {
      setNotifications('denied');
    } finally {
      setBusy(null);
    }
  };

  const finish = () => {
    updateSettings({
      onboarded: true,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      installedAt: settings.installedAt || Date.now(),
    });
    onDone();
  };

  const next = () => {
    if (step === 1) {
      updateSettings({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
    }
    if (step === STEPS - 1) {
      finish();
      return;
    }
    go(step + 1);
  };

  return (
    <View style={styles.flex}>
      <LinearGradient
        colors={['#03643A', '#023B22', '#01170E']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.ring} />
      <View pointerEvents="none" style={styles.ringSmall} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.top, { paddingTop: insets.top + 14 }]}>
          <View style={styles.topRow}>
            {step > 0 ? (
              <Pressable
                onPress={() => go(step - 1)}
                accessibilityRole="button"
                accessibilityLabel="Previous step"
                hitSlop={10}
                style={({ pressed }) => [
                  styles.backButton,
                  pressed ? { opacity: 0.6 } : null,
                ]}
              >
                <ArrowLeft size={17} color="#FFFFFF" strokeWidth={2} />
              </Pressable>
            ) : (
              <View style={styles.backButton} />
            )}
            <View style={styles.dots}>
              {Array.from({ length: STEPS }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === step
                      ? styles.dotActive
                      : index < step
                        ? styles.dotDone
                        : null,
                  ]}
                />
              ))}
            </View>
            <View style={styles.backButton} />
          </View>
        </View>

        <Animated.View style={[styles.flex, { opacity: fade }]}>
          <ScrollView
            contentContainerStyle={[
              styles.content,
              { paddingBottom: Math.max(insets.bottom, 16) + 132 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {step === 0 ? (
              <View style={styles.heroStep}>
                <Image
                  source={require('@/assets/images/logo-mark-dark.png')}
                  style={styles.logo}
                  contentFit="contain"
                  accessibilityLabel="Masjid As-Sunnah logo"
                />
                <AppText variant="label" color="rgba(232,201,122,0.9)">
                  Masjid As-Sunnah · Lakemba
                </AppText>
                <AppText style={styles.heroTitle}>
                  Salaams and welcome
                </AppText>
                <AppText variant="body" color="rgba(255,255,255,0.76)" style={styles.heroBody}>
                  Prayer times, programmes and the daily hadith of your masjid —
                  in one quiet place.
                </AppText>
                <View style={styles.arabicRow}>
                  <AppText variant="arabicMedium" color="rgba(232,201,122,0.92)">
                    السلام عليكم
                  </AppText>
                </View>
              </View>
            ) : null}

            {step === 1 ? (
              <StepCard
                icon={Sparkles}
                eyebrow="Step 2"
                title="What should we call you?"
                body="Your name is stored on this phone only. It is used for your greeting."
              >
                <View style={styles.fieldGroup}>
                  <AppText variant="label" color={colors.textMuted}>
                    First name
                  </AppText>
                  <TextInput
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="Yusuf"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="next"
                    style={[
                      styles.input,
                      { color: colors.text, backgroundColor: colors.surfaceMuted },
                    ]}
                    accessibilityLabel="First name"
                  />
                  <AppText variant="label" color={colors.textMuted}>
                    Last name
                  </AppText>
                  <TextInput
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Ahmed"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="words"
                    autoCorrect={false}
                    returnKeyType="done"
                    style={[
                      styles.input,
                      { color: colors.text, backgroundColor: colors.surfaceMuted },
                    ]}
                    accessibilityLabel="Last name"
                  />
                </View>
              </StepCard>
            ) : null}

            {step === 2 ? (
              <StepCard
                icon={ShieldCheck}
                eyebrow="Step 3"
                title="Private by design"
                body="This app has no ads and no trackers."
              >
                <View style={styles.assuranceList}>
                  {[
                    'No advertising, ever',
                    'No analytics or profiling',
                    'Your name and settings stay on this phone',
                    'Prayer times come straight from the masjid',
                  ].map((item) => (
                    <View key={item} style={styles.assuranceRow}>
                      <View style={styles.checkDot}>
                        <Check size={12} color="#042A18" strokeWidth={3} />
                      </View>
                      <AppText variant="small" color={colors.textSecondary} style={styles.assuranceText}>
                        {item}
                      </AppText>
                    </View>
                  ))}
                </View>
              </StepCard>
            ) : null}

            {step === 3 ? (
              <StepCard
                icon={MapPin}
                eyebrow="Step 4"
                title="Allow location"
                body="Location is used only to find the Qibla direction and to know when you are at the masjid for Silent in Mosque."
              >
                <PermissionRow
                  state={location}
                  idleLabel="Allow location"
                  grantedLabel="Location allowed"
                  deniedLabel="Location is off"
                  busy={busy === 'location'}
                  onPress={askLocation}
                />
                <AppText variant="caption" color={colors.textMuted} style={styles.note}>
                  You can change this later in your phone settings.
                </AppText>
              </StepCard>
            ) : null}

            {step === 4 ? (
              <StepCard
                icon={BellRing}
                eyebrow="Step 5"
                title="Enable notifications"
                body="Get a quiet reminder at each athan and iqamah. Nothing else."
              >
                <PermissionRow
                  state={notifications}
                  idleLabel="Enable notifications"
                  grantedLabel="Notifications on"
                  deniedLabel="Notifications are off"
                  busy={busy === 'notifications'}
                  onPress={askNotifications}
                />
                <AppText variant="caption" color={colors.textMuted} style={styles.note}>
                  You can fine-tune every alert later in Settings.
                </AppText>
              </StepCard>
            ) : null}

            {step === 5 ? (
              <StepCard
                icon={Languages}
                eyebrow="Step 6"
                title="Select language"
                body="The app uses this language for its menus and greetings."
              >
                <View style={styles.languageList}>
                  {LANGUAGES.map((language) => {
                    const selected = settings.language === language.id;
                    return (
                      <Pressable
                        key={language.id}
                        onPress={() =>
                          updateSettings({ language: language.id as AppLanguage })
                        }
                        accessibilityRole="radio"
                        accessibilityState={{ checked: selected }}
                        accessibilityLabel={language.label}
                        style={({ pressed }) => [
                          styles.languageRow,
                          {
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                            backgroundColor: selected
                              ? colors.primarySoft
                              : colors.surface,
                          },
                          pressed ? { opacity: 0.7 } : null,
                        ]}
                      >
                        <View style={styles.languageText}>
                          <AppText variant="smallMedium">{language.label}</AppText>
                          <AppText variant="caption" color={colors.textMuted}>
                            {language.native}
                          </AppText>
                        </View>
                        {selected ? (
                          <Check size={17} color={colors.primary} strokeWidth={2.4} />
                        ) : (
                          <ChevronRight size={16} color={colors.textMuted} strokeWidth={1.8} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </StepCard>
            ) : null}

            {step === 6 ? (
              <View style={styles.showcase}>
                <AppText variant="label" color="rgba(232,201,122,0.9)">
                  Step 7 · New
                </AppText>
                <AppText style={styles.showcaseTitle}>Silent in Mosque</AppText>
                <View style={styles.phoneMock}>
                  <View style={styles.phoneNotch} />
                  <VolumeX size={30} color="#E8C97A" strokeWidth={1.8} />
                  <AppText variant="smallMedium" color="#FFFFFF" style={styles.phoneTitle}>
                    Silent for prayer
                  </AppText>
                  <AppText variant="caption" color="rgba(255,255,255,0.6)" style={styles.phoneBody}>
                    You are at Masjid As-Sunnah
                  </AppText>
                  <View style={styles.phonePill}>
                    <MoonStar size={12} color="#042A18" strokeWidth={2.2} />
                    <AppText variant="caption" color="#042A18" style={styles.phonePillText}>
                      Silent until you leave
                    </AppText>
                  </View>
                </View>
                <View style={styles.toggleRow}>
                  <View style={styles.toggleText}>
                    <AppText variant="bodyMedium" color="#FFFFFF">
                      Turn it on
                    </AppText>
                    <AppText variant="caption" color="rgba(255,255,255,0.66)">
                      {Platform.OS === 'ios'
                        ? 'We will ask you to silence your phone when you arrive.'
                        : 'Your phone goes silent when you enter the masjid.'}
                    </AppText>
                  </View>
                  <Switch
                    value={settings.silentInMosque}
                    onValueChange={(silentInMosque) =>
                      updateSettings({ silentInMosque })
                    }
                    trackColor={{ false: 'rgba(255,255,255,0.25)', true: '#5FC79A' }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="rgba(255,255,255,0.25)"
                    accessibilityLabel="Silent in mosque"
                  />
                </View>
              </View>
            ) : null}

            {step === 7 ? (
              <View style={styles.heroStep}>
                <View style={styles.thankIcon}>
                  <Check size={26} color="#042A18" strokeWidth={3} />
                </View>
                <AppText style={styles.heroTitle}>
                  Jazakallahu khairan{firstName.trim() ? `, ${firstName.trim()}` : ''}
                </AppText>
                <AppText variant="body" color="rgba(255,255,255,0.76)" style={styles.heroBody}>
                  Thank you for using the Masjid As-Sunnah app. May it bring you
                  closer to your masjid, every day.
                </AppText>
                <AppText variant="caption" color="rgba(255,255,255,0.5)" style={styles.thankFoot}>
                  {SITE.addressShort}
                </AppText>
              </View>
            ) : null}
          </ScrollView>
        </Animated.View>

        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 14) + 6 },
          ]}
        >
          <View style={styles.footerInner}>
            <Button
              label={step === STEPS - 1 ? 'Open the app' : 'Continue'}
              onPress={next}
              icon={step === STEPS - 1 ? Check : ArrowRight}
              style={styles.cta}
            />
            {step === 1 || step === 2 ? null : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

function StepCard({
  icon: Icon,
  eyebrow,
  title,
  body,
  children,
}: {
  icon: typeof ShieldCheck;
  eyebrow: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      <View style={[styles.cardIcon, { backgroundColor: colors.primarySoft }]}>
        <Icon size={20} color={colors.primary} strokeWidth={1.9} />
      </View>
      <AppText variant="label" color={colors.primary} style={styles.cardEyebrow}>
        {eyebrow}
      </AppText>
      <AppText variant="title" style={styles.cardTitle}>
        {title}
      </AppText>
      <AppText variant="small" color={colors.textSecondary} style={styles.cardBody}>
        {body}
      </AppText>
      <View style={styles.cardContent}>{children}</View>
    </View>
  );
}

function PermissionRow({
  state,
  idleLabel,
  grantedLabel,
  deniedLabel,
  busy,
  onPress,
}: {
  state: PermissionState;
  idleLabel: string;
  grantedLabel: string;
  deniedLabel: string;
  busy: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const granted = state === 'granted';
  const denied = state === 'denied';

  return (
    <Pressable
      onPress={granted ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={granted ? grantedLabel : idleLabel}
      disabled={granted || busy}
      style={({ pressed }) => [
        styles.permission,
        {
          borderColor: granted ? colors.primaryBorder : colors.border,
          backgroundColor: granted ? colors.primarySoft : colors.surfaceMuted,
        },
        pressed ? { opacity: 0.72 } : null,
      ]}
    >
      <View
        style={[
          styles.permissionDot,
          {
            backgroundColor: granted
              ? colors.primary
              : denied
                ? colors.dangerSoft
                : colors.surface,
            borderColor: granted ? colors.primary : colors.border,
          },
        ]}
      >
        {granted ? (
          <Check size={13} color="#FFFFFF" strokeWidth={3} />
        ) : (
          <View
            style={[
              styles.permissionInner,
              { backgroundColor: denied ? colors.danger : colors.borderStrong },
            ]}
          />
        )}
      </View>
      <AppText variant="smallMedium" style={styles.permissionLabel}>
        {granted ? grantedLabel : denied ? deniedLabel : idleLabel}
      </AppText>
      {busy ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : !granted ? (
        <ChevronRight size={16} color={colors.textMuted} strokeWidth={1.8} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  ring: {
    position: 'absolute',
    width: 460,
    height: 460,
    borderRadius: 230,
    borderWidth: 1,
    borderColor: 'rgba(232,201,122,0.10)',
    top: -180,
    right: -160,
  },
  ringSmall: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    bottom: -120,
    left: -100,
  },
  top: { paddingHorizontal: spacing.lg },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  dotActive: {
    width: 18,
    backgroundColor: '#E8C97A',
  },
  dotDone: { backgroundColor: 'rgba(255,255,255,0.5)' },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing['2xl'],
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  heroStep: { alignItems: 'center', paddingTop: spacing.lg, gap: spacing.sm },
  logo: { width: 132, height: 132, marginBottom: spacing.base },
  heroTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.8,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  heroBody: {
    textAlign: 'center',
    marginTop: spacing.sm,
    maxWidth: 320,
    lineHeight: 22,
  },
  arabicRow: { marginTop: spacing.xl },
  card: {
    borderRadius: radius['2xl'],
    padding: spacing.lg,
    gap: spacing.xs,
  },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  cardEyebrow: { marginBottom: 2 },
  cardTitle: { marginBottom: 2 },
  cardBody: { lineHeight: 19 },
  cardContent: { marginTop: spacing.base + 2, gap: spacing.base },
  fieldGroup: { gap: spacing.xs },
  input: {
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontFamily: 'Poppins_500Medium',
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  assuranceList: { gap: spacing.md },
  assuranceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E8C97A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  assuranceText: { flex: 1, marginTop: 1 },
  permission: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 56,
  },
  permissionDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionInner: { width: 8, height: 8, borderRadius: 4 },
  permissionLabel: { flex: 1 },
  note: { lineHeight: 16 },
  languageList: { gap: spacing.sm },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    minHeight: 58,
  },
  languageText: { flex: 1, gap: 1 },
  showcase: { gap: spacing.sm },
  showcaseTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.8,
    color: '#FFFFFF',
  },
  phoneMock: {
    marginTop: spacing.lg,
    borderRadius: 34,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(6, 24, 16, 0.55)',
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  phoneNotch: {
    width: 74,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginBottom: spacing.lg,
  },
  phoneTitle: { marginTop: spacing.xs },
  phoneBody: { marginTop: -2 },
  phonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.md,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: '#E8C97A',
  },
  phonePillText: { fontSize: 10.5, lineHeight: 14, fontFamily: 'Poppins_600SemiBold' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: 'rgba(255,255,255,0.07)',
    padding: spacing.base,
  },
  toggleText: { flex: 1, gap: 2 },
  thankIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#E8C97A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  thankFoot: { marginTop: spacing.xl },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    backgroundColor: 'rgba(1, 23, 14, 0.55)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  footerInner: { maxWidth: 560, width: '100%', alignSelf: 'center' },
  cta: { minHeight: 54 },
});

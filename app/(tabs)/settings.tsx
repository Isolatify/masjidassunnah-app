import { useRouter } from 'expo-router';
import {
  BellRing,
  CalendarClock,
  ChevronRight,
  Compass,
  Languages,
  LayoutGrid,
  Mail,
  MapPin,
  Minus,
  Moon,
  Phone,
  Plus,
  ShieldCheck,
  Smartphone,
  Sun,
  SunMoon,
  VolumeX,
  type LucideIcon,
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { Screen } from '@/components/ui/Screen';
import { LANGUAGES } from '@/constants/i18n';
import { APP, SITE } from '@/constants/config';
import { radius, spacing } from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { ThemeMode } from '@/types';

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];
const TEXT_STEPS = [13, 15, 17, 19, 21] as const;

/**
 * The Settings menu.
 *
 * Most switches are here, not one page deeper: appearance, language, the
 * reminders and Silent in Mosque all change in place and say what they did.
 * Only the things that need their own room — the name, the notifications
 * detail, the prayer options, the widgets board — open a page, and each of
 * those rows carries the value you are about to change.
 */
export default function SettingsScreen() {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const { settings, updateSettings, saving, savedAt, t } = useSettings();
  const [savedFlash, setSavedFlash] = useState(false);
  const lastSavedRef = useRef(savedAt);

  useEffect(() => {
    if (savedAt && savedAt !== lastSavedRef.current) {
      lastSavedRef.current = savedAt;
      setSavedFlash(true);
      const timer = setTimeout(() => setSavedFlash(false), 1900);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [savedAt]);

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t('event.linkError.title'), t('event.linkError.body'));
    }
  };

  const fullName = `${settings.firstName} ${settings.lastName}`.trim();
  const initials =
    `${settings.firstName.charAt(0)}${settings.lastName.charAt(0)}`.toUpperCase();
  const reminderCount = [
    settings.prayerReminders,
    settings.iqamahReminders,
    settings.shuruqReminders,
    settings.hadithReminders,
    settings.eventReminders,
    settings.liveReminders,
  ].filter(Boolean).length;
  const language =
    LANGUAGES.find((entry) => entry.id === settings.language)?.native ?? 'English';

  const themeMode = settings.themeMode;
  const textIndex = TEXT_STEPS.reduce(
    (best, step, index) =>
      Math.abs(step - settings.textSize) < Math.abs(TEXT_STEPS[best] - settings.textSize)
        ? index
        : best,
    1,
  );

  const setTheme = (mode: ThemeMode) => updateSettings({ themeMode: mode });

  const openLanguage = () => router.push('/settings/language');

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="title" numberOfLines={1} style={styles.headerTitle}>
          {t('settings.title')}
        </AppText>
        <View style={styles.savedWrap} pointerEvents="none">
          {saving ? (
            <View style={[styles.savedPill, { backgroundColor: colors.surfaceMuted }]}>
              <ActivityIndicator size="small" color={colors.textMuted} />
              <AppText variant="caption" color={colors.textMuted}>
                {t('settings.saving')}…
              </AppText>
            </View>
          ) : savedFlash ? (
            <View style={[styles.savedPill, { backgroundColor: colors.primarySoft }]}>
              <View style={[styles.savedDot, { backgroundColor: colors.primary }]} />
              <AppText variant="caption" color={colors.primary}>
                {t('settings.saved')}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>

      {/* The one place your name lives. It used to be a card and a row at
          once; the card is the entry, and it shows what the masjid greets. */}
      <Reveal delay={20}>
        <Pressable
          onPress={() => router.push('/settings/profile')}
          accessibilityRole="button"
          accessibilityLabel={t('settings.profile')}
          accessibilityHint={t('settings.profileDesc')}
          style={({ pressed }) => [
            styles.profileCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed ? { opacity: 0.78, transform: [{ scale: 0.995 }] } : null,
          ]}
        >
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primaryBorder,
              },
            ]}
          >
            <AppText style={[styles.initials, { color: colors.primary }]}>
              {initials || 'MS'}
            </AppText>
          </View>
          <View style={styles.profileText}>
            <AppText variant="bodyMedium" numberOfLines={1}>
              {fullName || t('common.yourProfile')}
            </AppText>
            <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
              {settings.firstName ? t('settings.savedOnPhone') : t('common.addName')}
            </AppText>
          </View>
          <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
        </Pressable>
      </Reveal>

      <Reveal delay={60}>
        <SettingsGroup title={t('settings.groupLook')}>
          <SettingRow icon={SunMoon} title={t('sa.appTheme')} stacked>
            <SegmentedControl
              value={themeMode}
              options={[
                { value: 'system', label: t('sa.auto'), icon: SunMoon },
                {
                  value: 'light',
                  label: t('sa.light'),
                  icon: Sun,
                },
                { value: 'dark', label: t('sa.dark'), icon: Moon },
              ]}
              onChange={setTheme}
            />
          </SettingRow>
          <SettingRow
            icon={Plus}
            title={t('sa.textSize')}
            description={t('sa.textSizeHelp')}
            stacked
          >
            <View style={styles.stepper}>
              <StepperButton
                icon={Minus}
                disabled={textIndex === 0}
                onPress={() => {
                  const next = Math.max(0, textIndex - 1);
                  updateSettings({ textSizeMode: 'custom', textSize: TEXT_STEPS[next] });
                }}
                label={t('sa.textSmaller')}
              />
              <View style={styles.stepperValue}>
                <AppText
                  variant="bodyMedium"
                  style={styles.stepperDigits}
                  accessibilityLabel={`${settings.textSize} points`}
                >
                  {settings.textSizeMode === 'auto'
                    ? t('sa.auto')
                    : `${settings.textSize} pt`}
                </AppText>
              </View>
              <StepperButton
                icon={Plus}
                disabled={textIndex === TEXT_STEPS.length - 1}
                onPress={() => {
                  const next = Math.min(TEXT_STEPS.length - 1, textIndex + 1);
                  updateSettings({ textSizeMode: 'custom', textSize: TEXT_STEPS[next] });
                }}
                label={t('sa.textLarger')}
              />
            </View>
          </SettingRow>
          <SettingRow
            icon={Languages}
            title={t('language.title')}
            description={t('settings.languageDesc')}
            value={language}
            onPress={openLanguage}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={110}>
        <SettingsGroup
          title={t('settings.groupReminders')}
          footnote={t('settings.remindersNote')}
        >
          <SettingRow
            icon={BellRing}
            title={t('settings.notifications')}
            description={t('settings.notificationsDesc')}
            value={
              reminderCount === 0
                ? t('common.off')
                : reminderCount === 6
                  ? t('common.all')
                  : `${reminderCount}/6`
            }
            onPress={() => router.push('/settings/notifications')}
          />
          <SettingRow
            icon={VolumeX}
            iconTint={colors.gold}
            iconBackground={colors.goldSoft}
            title={t('settings.silent')}
            description={t('settings.silentDesc')}
            onPress={() => router.push('/settings/silent-mosque')}
            right={
              <Switch
                value={settings.silentInMosque}
                onValueChange={(silentInMosque) => updateSettings({ silentInMosque })}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('ss.a11y')}
              />
            }
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={160}>
        <SettingsGroup title={t('settings.groupContent')}>
          <SettingRow
            icon={Compass}
            title={t('settings.prayer')}
            description={t('settings.prayerDesc')}
            value={t(`sq.short.${settings.refreshMinutes}`)}
            onPress={() => router.push('/settings/prayer')}
          />
          <SettingRow
            icon={LayoutGrid}
            title={t('settings.widgets')}
            description={t('settings.widgetsDesc')}
            value={settings.widgetsEnabled ? t('common.on') : t('common.off')}
            onPress={() => router.push('/widgets')}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={210}>
        <SettingsGroup title={t('settings.masjid')}>
          <SettingRow
            icon={Phone}
            title={t('settings.call')}
            description={SITE.phone}
            onPress={() => openLink(SITE.phoneHref)}
          />
          <SettingRow
            icon={MapPin}
            title={t('settings.directions')}
            description={SITE.addressShort}
            onPress={() => openLink(SITE.mapsUrl)}
          />
          <SettingRow
            icon={Mail}
            title={t('settings.email')}
            description={SITE.email}
            onPress={() => openLink(SITE.emailHref)}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={260}>
        <SettingsGroup title={t('settings.app')}>
          <SettingRow
            icon={ShieldCheck}
            title={t('settings.privacy')}
            onPress={() => router.push('/privacy')}
          />
          <SettingRow
            icon={Smartphone}
            title={t('settings.version')}
            value={APP.version}
            onPress={() => router.push('/settings/about-app')}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={300}>
        <View style={styles.footer}>
          <View style={[styles.footerIcon, { backgroundColor: colors.primarySoft }]}>
            <CalendarClock size={15} color={colors.primary} strokeWidth={1.9} />
          </View>
          <AppText variant="caption" color={colors.textMuted} style={styles.footerText}>
            {SITE.name} · {SITE.addressShort}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} style={styles.footerText}>
            {t('st.built')} {isDark ? '·' : ''}
          </AppText>
        </View>
      </Reveal>
    </Screen>
  );
}

/** A three-way switch that shows every option at once. */
function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; icon: LucideIcon }[];
  onChange: (value: T) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[styles.segments, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}
      accessibilityRole="radiogroup"
    >
      {options.map((option) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.label}
            style={({ pressed }) => [
              styles.segment,
              selected
                ? [
                    styles.segmentOn,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.primaryBorder,
                      shadowColor: colors.shadow,
                    },
                  ]
                : null,
              pressed && !selected ? { opacity: 0.66 } : null,
            ]}
          >
            <Icon
              size={15}
              color={selected ? colors.primary : colors.textMuted}
              strokeWidth={selected ? 2.2 : 1.8}
            />
            <AppText
              variant="smallMedium"
              color={selected ? colors.primary : colors.textSecondary}
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function StepperButton({
  icon: Icon,
  onPress,
  disabled,
  label,
}: {
  icon: LucideIcon;
  onPress: () => void;
  disabled?: boolean;
  label: string;
}) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.stepperButton,
        {
          backgroundColor: colors.surface,
          borderColor: disabled ? colors.border : colors.primaryBorder,
        },
        pressed ? { transform: [{ scale: 0.94 }] } : null,
        disabled ? { opacity: 0.36 } : null,
      ]}
    >
      <Icon size={16} color={colors.primary} strokeWidth={2.2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 40,
  },
  headerTitle: { flexShrink: 1 },
  savedWrap: { minWidth: 84, alignItems: 'flex-end' },
  savedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  savedDot: { width: 6, height: 6, borderRadius: 3 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.base,
    marginTop: spacing.lg,
    marginBottom: spacing.xl + 4,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  profileText: { flex: 1, gap: 2 },
  segments: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: radius.md + 2,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.sm,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm + 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  segmentOn: {
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDigits: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.2,
  },
  footer: { alignItems: 'center', gap: 3, marginTop: spacing.xs },
  footerIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  footerText: { textAlign: 'center' },
});

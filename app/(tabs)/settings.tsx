import { useRouter } from 'expo-router';
import {
  BellRing,
  CalendarClock,
  ChevronRight,
  Compass,
  Info,
  Languages,
  LayoutGrid,
  Mail,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Smartphone,
  Sun,
  VolumeX,
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  StyleSheet,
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

/**
 * The Settings menu. Every row opens its own page, in the One UI manner; the
 * values on the right show the current choice before you go in.
 */
export default function SettingsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { settings, saving, savedAt, t } = useSettings();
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
  const reminderCount = [
    settings.prayerReminders,
    settings.iqamahReminders,
    settings.shuruqReminders,
    settings.hadithReminders,
    settings.eventReminders,
    settings.liveReminders,
  ].filter(Boolean).length;

  return (
    <Screen contentStyle={styles.content}>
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
      <AppText variant="small" color={colors.textMuted} style={styles.subtitle}>
        {t('settings.subtitle')}
      </AppText>

      <Reveal delay={30}>
        <Pressable
          onPress={() => router.push('/settings/profile')}
          accessibilityRole="button"
          accessibilityLabel="Open user profile"
          style={({ pressed }) => [
            styles.profileCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed ? { opacity: 0.75 } : null,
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
              {`${settings.firstName.charAt(0)}${settings.lastName.charAt(0)}`.toUpperCase() ||
                'MS'}
            </AppText>
          </View>
          <View style={styles.profileText}>
            <AppText variant="bodyMedium" numberOfLines={1}>
              {fullName || t('common.yourProfile')}
            </AppText>
            <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
              {settings.firstName
                ? t('settings.profileDesc')
                : t('common.addName')}
            </AppText>
          </View>
          <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
        </Pressable>
      </Reveal>

      <Reveal delay={80}>
        <SettingsGroup title={t('settings.preferences')}>
          <SettingRow
            icon={Sun}
            title={t('settings.profile')}
            description={t('settings.profileDesc')}
            value={fullName || t('common.notSet')}
            onPress={() => router.push('/settings/profile')}
          />
          <SettingRow
            icon={Moon}
            title={t('settings.appearance')}
            description={t('settings.appearanceDesc')}
            value={`${t(
              settings.themeMode === 'system'
                ? 'sa.auto'
                : settings.themeMode === 'light'
                  ? 'sa.light'
                  : 'sa.dark',
            )} · ${settings.textSize} pt`}
            onPress={() => router.push('/settings/appearance')}
          />
          <SettingRow
            icon={Languages}
            title={t('settings.language')}
            description={t('settings.languageDesc')}
            value={
              LANGUAGES.find((entry) => entry.id === settings.language)?.native ??
              'English'
            }
            onPress={() => router.push('/settings/language')}
          />
          <SettingRow
            icon={BellRing}
            title={t('settings.notifications')}
            description={t('settings.notificationsDesc')}
            value={
              reminderCount === 0 ? t('common.off') : `${reminderCount} ${t('common.on')}`
            }
            onPress={() => router.push('/settings/notifications')}
          />
          <SettingRow
            icon={Compass}
            title={t('settings.prayer')}
            description={t('settings.prayerDesc')}
            value={t(`sq.short.${settings.refreshMinutes}`)}
            onPress={() => router.push('/settings/prayer')}
          />
          <SettingRow
            icon={VolumeX}
            iconTint={colors.gold}
            iconBackground={colors.goldSoft}
            title={t('settings.silent')}
            description={t('settings.silentDesc')}
            value={settings.silentInMosque ? t('common.on') : t('common.off')}
            onPress={() => router.push('/settings/silent-mosque')}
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

      <Reveal delay={140}>
        <SettingsGroup title={t('settings.masjid')}>
          <SettingRow
            icon={Info}
            title={t('settings.about')}
            onPress={() => router.push('/about')}
          />
          <SettingRow
            icon={Phone}
            title={t('settings.call')}
            description={SITE.phone}
            onPress={() => openLink(SITE.phoneHref)}
          />
          <SettingRow
            icon={Mail}
            title={t('settings.email')}
            description={SITE.email}
            onPress={() => openLink(SITE.emailHref)}
          />
          <SettingRow
            icon={MapPin}
            title={t('settings.directions')}
            description={SITE.addressShort}
            onPress={() => openLink(SITE.mapsUrl)}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={200}>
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

      <Reveal delay={250}>
        <View style={styles.footer}>
          <View style={[styles.footerIcon, { backgroundColor: colors.primarySoft }]}>
            <CalendarClock size={15} color={colors.primary} strokeWidth={1.9} />
          </View>
          <AppText variant="caption" color={colors.textMuted} style={styles.footerText}>
            {SITE.name} · {SITE.addressShort}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} style={styles.footerText}>
            {t('st.built')}
          </AppText>
        </View>
      </Reveal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 40,
  },
  headerTitle: { flexShrink: 1 },
  subtitle: { marginTop: spacing.xs, marginBottom: spacing.lg },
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

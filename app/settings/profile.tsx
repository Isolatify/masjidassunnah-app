import { CalendarClock, User } from 'lucide-react-native';
import { StyleSheet, TextInput, View } from 'react-native';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { radius, spacing } from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

/** First and last name, and how long this app has lived on the phone. */
export default function ProfileSettingsScreen() {
  const { colors, textScale } = useAppTheme();
  const { settings, updateSettings, daysInstalled, t } = useSettings();

  const fullName = `${settings.firstName} ${settings.lastName}`.trim();
  const initials =
    `${settings.firstName.charAt(0)}${settings.lastName.charAt(0)}`.toUpperCase() ||
    'MS';
  const installed = settings.installedAt
    ? new Date(settings.installedAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : t('sp.today');

  return (
    <SubScreen title={t('sp.title')}>
      <Reveal>
        <View
          style={[
            styles.hero,
            { backgroundColor: colors.surface, borderColor: colors.border },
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
              {initials}
            </AppText>
          </View>
          <View style={styles.heroText}>
            <AppText variant="heading" numberOfLines={1}>
              {fullName || t('common.yourProfile')}
            </AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {t('sp.usedForGreeting')}
            </AppText>
          </View>
        </View>
      </Reveal>

      <Reveal delay={60}>
        <SettingsGroup
          title={t('sp.name')}
          footnote={t('sp.nameFootnote')}
        >
          <View style={styles.field}>
            <AppText variant="caption" color={colors.textMuted} style={styles.label}>
              {t('sp.firstName')}
            </AppText>
            <TextInput
              value={settings.firstName}
              onChangeText={(firstName) => updateSettings({ firstName })}
              placeholder={t('sp.firstName')}
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={40}
              returnKeyType="next"
              accessibilityLabel={t('sp.firstName')}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  color: colors.text,
                  fontSize: Math.round(15 * textScale),
                },
              ]}
            />
          </View>
          <View style={styles.field}>
            <AppText variant="caption" color={colors.textMuted} style={styles.label}>
              {t('sp.lastName')}
            </AppText>
            <TextInput
              value={settings.lastName}
              onChangeText={(lastName) => updateSettings({ lastName })}
              placeholder={t('sp.lastName')}
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={40}
              returnKeyType="done"
              accessibilityLabel={t('sp.lastName')}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  color: colors.text,
                  fontSize: Math.round(15 * textScale),
                },
              ]}
            />
          </View>
        </SettingsGroup>
      </Reveal>

      <Reveal delay={120}>
        <SettingsGroup title={t('sp.thisPhone')}>
          <SettingRow
            icon={CalendarClock}
            title={t('sp.usingFor')}
            value={t(daysInstalled === 1 ? 'sp.dayOne' : 'sp.days').replace(
              '{count}',
              String(daysInstalled),
            )}
          />
          <SettingRow
            icon={User}
            title={t('sp.firstInstalled')}
            value={installed}
            accessibilityHint={t('sp.firstInstalledHint')}
          />
        </SettingsGroup>
      </Reveal>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.base,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 27 },
  heroText: { flex: 1, gap: 3 },
  field: { paddingHorizontal: spacing.base, paddingVertical: spacing.sm, gap: 5 },
  label: { marginLeft: spacing.xs },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.medium,
  },
});

import { useRouter } from 'expo-router';
import { Info, ShieldCheck, Smartphone } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { APP, SITE } from '@/constants/config';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

/** Version and the short story of this app. */
export default function AboutAppSettingsScreen() {
  const { colors } = useAppTheme();
  const { t } = useSettings();
  const router = useRouter();

  return (
    <SubScreen title={t('sab.title')}>
      <Reveal>
        <View
          style={[
            styles.hero,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconTile, { backgroundColor: colors.primarySoft }]}>
            <Smartphone size={22} color={colors.primary} strokeWidth={1.9} />
          </View>
          <AppText variant="heading" style={styles.name}>
            Masjid As-Sunnah
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {t('sab.versionLine').replace('{version}', APP.version)}
          </AppText>
          <AppText variant="small" color={colors.textSecondary} style={styles.body}>
            {t('sab.body')}
          </AppText>
        </View>
      </Reveal>

      <Reveal delay={70}>
        <SettingsGroup title={t('sab.details')}>
          <SettingRow
            icon={Info}
            title={t('settings.version')}
            value={APP.version}
            accessibilityHint={t('sab.versionHint')}
          />
          <SettingRow
            icon={ShieldCheck}
            title={t('settings.privacy')}
            onPress={() => router.push('/privacy')}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={130}>
        <AppText variant="caption" color={colors.textMuted} style={styles.footer}>
          {SITE.name} · {SITE.addressShort}
        </AppText>
      </Reveal>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    gap: spacing.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
    alignItems: 'flex-start',
  },
  iconTile: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: { marginBottom: 1 },
  body: { marginTop: spacing.sm, lineHeight: 20 },
  footer: { textAlign: 'center', marginTop: spacing.sm },
});

import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { APP, SITE } from '@/constants/config';
import { formatString } from '@/constants/i18n';
import { spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

const SECTIONS = [1, 2, 3, 4, 5, 6] as const;

export default function PrivacyScreen() {
  const { colors } = useAppTheme();
  const { t } = useSettings();

  return (
    <SubScreen title={t('privacy.title')}>
      <AppText variant="caption" color={colors.textMuted}>
        {formatString(t('privacy.updated'), { date: APP.privacyUpdated })}
      </AppText>
      <View style={styles.list}>
        {SECTIONS.map((section, index) => (
          <Reveal
            key={section}
            delay={60 + index * 45}
            offset={12}
            style={styles.section}
          >
            <AppText variant="subheading">
              {t(`privacy.s${section}.title`)}
            </AppText>
            <AppText
              variant="body"
              color={colors.textSecondary}
              style={styles.body}
            >
              {formatString(t(`privacy.s${section}.body`), {
                email: SITE.email,
              })}
            </AppText>
          </Reveal>
        ))}
      </View>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.lg, gap: spacing.xl },
  section: { gap: spacing.sm },
  body: { lineHeight: 23 },
});

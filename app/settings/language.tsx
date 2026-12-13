import { Check, Info } from 'lucide-react-native';
import { useCallback } from 'react';
import { I18nManager, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { LANGUAGES, isRtlLanguage } from '@/constants/i18n';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { AppLanguage } from '@/types';

/**
 * The app ships five languages. Choosing one rewrites every label the app
 * translates, and flips the layout direction for Arabic and Urdu.
 */
export default function LanguageSettingsScreen() {
  const { colors } = useAppTheme();
  const { settings, updateSettings, t } = useSettings();
  const active = settings.language;
  const rtl = isRtlLanguage(active);

  const choose = useCallback(
    (language: AppLanguage) => {
      updateSettings({ language });
      const nextRtl = isRtlLanguage(language);
      if (Platform.OS === 'web') {
        if (typeof document !== 'undefined') {
          document.documentElement.dir = nextRtl ? 'rtl' : 'ltr';
          document.documentElement.lang = language;
        }
        return;
      }
      // Native layout direction is fixed when the app starts, so it is stored
      // here and picked up on the next open.
      I18nManager.allowRTL(nextRtl);
      I18nManager.forceRTL(nextRtl);
    },
    [updateSettings],
  );

  return (
    <SubScreen title={t('settings.language')}>
      <Reveal>
        <AppText variant="small" color={colors.textMuted} style={styles.intro}>
          {t('language.intro')}
        </AppText>
      </Reveal>

      <Reveal delay={50}>
        <SettingsGroup title={t('language.title')}>
          {LANGUAGES.map((entry) => {
            const selected = entry.id === active;
            return (
              <Pressable
                key={entry.id}
                onPress={() => choose(entry.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={entry.label}
                android_ripple={{ color: colors.surfaceMuted }}
                style={({ pressed }) => [
                  styles.row,
                  pressed ? { backgroundColor: colors.surfaceMuted } : null,
                ]}
              >
                <View style={styles.text}>
                  <AppText
                    variant="bodyMedium"
                    color={selected ? colors.primary : colors.text}
                    style={styles.nativeName}
                  >
                    {entry.native}
                  </AppText>
                  <AppText
                    variant="caption"
                    color={colors.textMuted}
                    style={styles.nativeName}
                  >
                    {entry.label}
                    {entry.rtl ? ` · ${t('language.rtl')}` : ''}
                  </AppText>
                </View>
                {selected ? (
                  <Check size={18} color={colors.primary} strokeWidth={2.3} />
                ) : null}
              </Pressable>
            );
          })}
        </SettingsGroup>
      </Reveal>

      <Reveal delay={110}>
        <View style={[styles.note, { backgroundColor: colors.surfaceMuted }]}>
          <Info size={15} color={colors.gold} strokeWidth={2} />
          <AppText variant="caption" color={colors.textSecondary} style={styles.noteText}>
            {rtl && Platform.OS !== 'web'
              ? t('language.reopen')
              : t('language.note')}
          </AppText>
        </View>
      </Reveal>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  intro: { lineHeight: 19, marginBottom: spacing.lg },
  row: {
    minHeight: 60,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: { flex: 1, gap: 2 },
  // The row reads left to right even when the name itself is right to left,
  // so every language lines up under the same edge.
  nativeName: { textAlign: 'left', writingDirection: 'ltr' },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radius.lg,
    padding: spacing.base,
  },
  noteText: { flex: 1, lineHeight: 17 },
});

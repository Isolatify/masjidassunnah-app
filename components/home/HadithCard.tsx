import { useRouter } from 'expo-router';
import { ArrowRight, Quote } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { Skeleton } from '@/components/ui/Skeleton';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { getDailyHadith } from '@/services/hadithService';
import type { Hadith } from '@/types';

/** A short view of the daily hadith. Tap it to read the whole narration. */
export function HadithCard() {
  const { colors, isDark } = useAppTheme();
  const { t } = useSettings();
  const router = useRouter();
  const [hadith, setHadith] = useState<Hadith | null>(null);

  useEffect(() => {
    let alive = true;
    getDailyHadith()
      .then((value) => {
        if (alive) setHadith(value);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const long = (hadith?.text.length ?? 0) > 180;

  return (
    <PressableScale
      onPress={() => router.push('/hadith')}
      accessibilityRole="button"
      accessibilityLabel={
        hadith
          ? `${t('section.hadith')}: ${hadith.text}. ${t('hadith.readFull')}.`
          : t('hadith.openA11y')
      }
      scaleTo={0.985}
      style={[
        styles.card,
        {
          borderRadius: radius.xl,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <View style={styles.head}>
        <View
          style={[
            styles.icon,
            { backgroundColor: isDark ? colors.goldSoft : '#F5EEDC' },
          ]}
        >
          <Quote size={15} color={colors.gold} strokeWidth={2} />
        </View>
        <AppText variant="label" color={colors.gold} numberOfLines={1} style={styles.label}>
          {t('section.hadith')}
        </AppText>
        {hadith ? (
          <View style={[styles.grade, { backgroundColor: colors.primarySoft }]}>
            <AppText variant="caption" color={colors.primary} numberOfLines={1}>
              {hadith.grade ?? 'Sahih'}
            </AppText>
          </View>
        ) : null}
      </View>

      {hadith ? (
        <>
          <AppText
            variant="body"
            color={colors.text}
            style={styles.text}
            numberOfLines={long ? 4 : undefined}
          >
            {hadith.text}
          </AppText>

          <View style={styles.foot}>
            <AppText variant="caption" color={colors.textMuted} numberOfLines={1} style={styles.reference}>
              {hadith.reference}
            </AppText>
            <View style={styles.more}>
              <AppText variant="caption" color={colors.primary} numberOfLines={1}>
                {long ? t('hadith.readFull') : t('hadith.openShort')}
              </AppText>
              <ArrowRight size={13} color={colors.primary} strokeWidth={2.2} />
            </View>
          </View>
        </>
      ) : (
        <View style={styles.loading}>
          <Skeleton width="100%" height={12} />
          <Skeleton width="92%" height={12} />
          <Skeleton width="60%" height={12} />
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.base,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, letterSpacing: 1.2 },
  grade: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    maxWidth: '38%',
  },
  text: { lineHeight: 22, marginTop: 2 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  reference: { flexShrink: 1 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  loading: { gap: 8, paddingVertical: 4 },
});

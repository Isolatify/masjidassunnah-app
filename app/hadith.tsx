import { BookOpen, Quote, Share2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { Skeleton } from '@/components/ui/Skeleton';
import { SubScreen } from '@/components/ui/SubScreen';
import { Reveal } from '@/components/ui/Reveal';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { useSettings } from '@/providers/SettingsProvider';
import { getDailyHadith } from '@/services/hadithService';
import type { Hadith } from '@/types';
import { formatDateFull, sydneyDateKey } from '@/utils/time';

/** The whole narration, opened from the card on Home. */
export default function HadithScreen() {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [error, setError] = useState(false);
  const todayKey = sydneyDateKey();

  useEffect(() => {
    let alive = true;
    getDailyHadith(todayKey)
      .then((value) => {
        if (alive) setHadith(value);
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, [todayKey]);

  const share = () => {
    if (!hadith) return;
    Share.share({
      message: `"${hadith.text}"\n\n${hadith.reference}${hadith.grade ? ` · ${hadith.grade}` : ''}`,
    }).catch(() => undefined);
  };

  return (
    <SubScreen title={t('hadith.title')}>
      <Reveal>
        <AppText variant="caption" color={colors.textMuted}>
          {formatDateFull(todayKey, settings.language)}
        </AppText>
      </Reveal>

      <Reveal delay={70}>
        <Card style={styles.card} elevated>
          <View style={styles.head}>
            <View style={[styles.icon, { backgroundColor: colors.goldSoft }]}>
              <Quote size={16} color={colors.gold} strokeWidth={2} />
            </View>
            <AppText variant="label" color={colors.gold} style={styles.eyebrow}>
              {t('hadith.narration')}
            </AppText>
          </View>

          {hadith ? (
            <>
              {hadith.arabic ? (
                <AppText variant="arabicMedium" style={styles.arabic}>
                  {hadith.arabic}
                </AppText>
              ) : null}
              <AppText variant="body" style={styles.text}>
                {hadith.text}
              </AppText>

              <View style={[styles.rule, { backgroundColor: colors.border }]} />

              <View style={styles.metaRow}>
                <BookOpen size={15} color={colors.gold} strokeWidth={1.9} />
                <View style={styles.metaText}>
                  <AppText variant="smallMedium">{hadith.book}</AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    {hadith.reference}
                  </AppText>
                </View>
                {hadith.grade ? (
                  <View
                    style={[styles.grade, { backgroundColor: colors.primarySoft }]}
                  >
                    <AppText variant="caption" color={colors.primary}>
                      {hadith.grade}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </>
          ) : (
            <View style={styles.loading}>
              <Skeleton width="100%" height={14} />
              <Skeleton width="94%" height={14} />
              <Skeleton width="88%" height={14} />
              <Skeleton width="60%" height={14} />
            </View>
          )}

          {error ? (
            <AppText variant="caption" color={colors.textMuted}>
              {t('hadith.error')}
            </AppText>
          ) : null}
        </Card>
      </Reveal>

      <Reveal delay={140}>
        <PressableScale
          onPress={share}
          accessibilityRole="button"
          accessibilityLabel={t('hadith.share')}
          style={styles.share}
        >
          <View style={[styles.shareInner, { borderColor: colors.border }]}>
            <Share2 size={16} color={colors.primary} strokeWidth={2} />
            <AppText variant="smallMedium" color={colors.primary}>
              {t('hadith.share')}
            </AppText>
          </View>
        </PressableScale>
      </Reveal>

      <Reveal delay={200}>
        <AppText variant="caption" color={colors.textMuted} style={styles.footnote}>
          {t('hadith.footnote')}
        </AppText>
      </Reveal>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.base, padding: spacing.lg, gap: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { flex: 1 },
  arabic: { textAlign: 'right', lineHeight: 34 },
  text: { lineHeight: 26 },
  rule: { height: StyleSheet.hairlineWidth },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaText: { flex: 1, gap: 1 },
  grade: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  loading: { gap: 10, paddingVertical: spacing.sm },
  share: { marginTop: spacing.base },
  shareInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 50,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  footnote: { marginTop: spacing.lg, textAlign: 'center' },
});

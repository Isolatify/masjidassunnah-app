import { Quote } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getDailyHadith } from '@/services/hadithService';
import type { Hadith } from '@/types';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Skeleton } from '../ui/Skeleton';
import { WIDGET_ROW, WidgetFrame, type WidgetProps } from './WidgetFrame';

/** Hadith of the day from the daily hadith service. */
export function HadithWidget({ rows, compact }: WidgetProps) {
  const { colors } = useAppTheme();
  const { t } = useSettings();
  const [hadith, setHadith] = useState<Hadith | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getDailyHadith()
      .then((value) => {
        if (alive) setHadith(value);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const height = rows * WIDGET_ROW;
  const lines = rows <= 1 ? 1 : rows === 2 ? 3 : rows === 3 ? 5 : 8;
  const showArabic = rows >= 4 && Boolean(hadith?.arabic);
  const showSource = rows >= 3;

  return (
    <WidgetFrame title={t('widget.hadith')} icon={Quote} height={height} compact={compact}>
      {loading && !hadith ? (
        <View style={styles.loading}>
          <Skeleton width="100%" height={12} />
          <Skeleton width="88%" height={12} />
          {rows >= 3 ? <Skeleton width="46%" height={11} /> : null}
        </View>
      ) : !hadith ? (
        <AppText variant="caption" color={colors.textMuted}>
          No hadith could be loaded. It will appear when you are online.
        </AppText>
      ) : (
        <View style={styles.stack}>
          {showArabic && hadith.arabic ? (
            <AppText
              numberOfLines={1}
              style={[styles.arabic, { color: colors.primary }]}
            >
              {hadith.arabic}
            </AppText>
          ) : null}
          <AppText
            variant="small"
            color={colors.textSecondary}
            numberOfLines={lines}
            style={styles.text}
          >
            {hadith.text}
          </AppText>
          {showSource ? (
            <AppText
              variant="caption"
              color={colors.textMuted}
              numberOfLines={1}
              style={styles.source}
            >
              {hadith.book}
              {hadith.grade ? ` · ${hadith.grade}` : ''}
            </AppText>
          ) : null}
        </View>
      )}
    </WidgetFrame>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 8, paddingTop: 2 },
  stack: { flex: 1, gap: 3 },
  arabic: {
    fontFamily: 'ReemKufi_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  text: { flexShrink: 1 },
  source: { marginTop: 'auto' },
});

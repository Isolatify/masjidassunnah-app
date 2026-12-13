import { Clock3, MoonStar } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { spacing } from '@/constants/spacing';
import { useNow } from '@/hooks/useNow';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { resolveNextPrayer, prayerProgress } from '@/utils/prayer';
import {
  addDaysToKey,
  countdownParts,
  formatCountdown,
  formatTime12,
  sydneyDateKey,
} from '@/utils/time';
import { AppText } from '../ui/AppText';
import { Skeleton } from '../ui/Skeleton';
import { WidgetFrame, WIDGET_ROW, type WidgetProps } from './WidgetFrame';

/** Live countdown to the next athan or iqamah, powered by the timetable. */
export function NextPrayerWidget({ rows, compact }: WidgetProps) {
  const { colors } = useAppTheme();
  const { t } = useSettings();
  const router = useRouter();
  const now = useNow(1000);
  const todayKey = sydneyDateKey(new Date(now));
  const tomorrowKey = addDaysToKey(todayKey, 1);
  const keys = useMemo(() => [todayKey, tomorrowKey], [todayKey, tomorrowKey]);
  const prayer = usePrayerTimes(keys);

  const today = prayer.days.find((day) => day.dateKey === todayKey) ?? null;
  const next = useMemo(
    () => resolveNextPrayer(prayer.days, new Date(now)),
    [prayer.days, now],
  );

  const body = prayer.loading && !next ? (
    <View style={styles.loading}>
      <Skeleton width={compact ? 74 : 120} height={22} />
      <Skeleton width={compact ? 54 : 90} height={12} />
    </View>
  ) : !next ? (
    <View style={styles.stack}>
      <AppText variant="smallMedium" numberOfLines={2}>
        {t('prayer.unavailable')}
      </AppText>
      <AppText variant="caption" color={colors.textMuted} numberOfLines={2}>
        {prayer.error ?? 'Connect to load the timetable.'}
      </AppText>
    </View>
  ) : (
    <NextPrayerBody
      next={next}
      today={today}
      now={now}
      rows={rows}
      compact={compact}
      onOpen={() => router.push('/prayer')}
    />
  );

  return (
    <WidgetFrame
      title={
        next?.phase === 'iqamah' ? t('home.iqamahIn') : t('widget.nextPrayer')
      }
      icon={next?.phase === 'iqamah' ? MoonStar : Clock3}
      height={rows * WIDGET_ROW}
      compact={compact}
      variant="green"
      accessibilityLabel={
        next
          ? `${t('widget.nextIn')} ${next.prayer.name}`
          : t('widget.nextPrayer')
      }
    >
      {body}
    </WidgetFrame>
  );
}

function NextPrayerBody({
  next,
  today,
  now,
  rows,
  compact,
  onOpen,
}: {
  next: NonNullable<ReturnType<typeof resolveNextPrayer>>;
  today: ReturnType<typeof usePrayerTimes>['days'][number] | null;
  now: number;
  rows: number;
  compact: boolean;
  onOpen: () => void;
}) {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const parts = countdownParts(next.target, now);
  const countdown = formatCountdown(parts);
  const progress = prayerProgress(next, today, now);
  const showTimes = rows >= 3;
  const showProgress = rows >= 2;

  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${t('widget.openPrayerTimes')} ${next.prayer.name}`}
      style={({ pressed }) => [styles.fill, pressed ? styles.pressed : null]}
    >
      <View style={styles.nameRow}>
        <View style={styles.nameBlock}>
          <AppText
            numberOfLines={1}
            style={[
              styles.prayerName,
              { fontSize: compact ? 21 : 27, lineHeight: compact ? 26 : 32 },
            ]}
          >
            {next.prayer.name}
          </AppText>
          <AppText
            variant="caption"
            color={colors.textMuted}
            numberOfLines={1}
          >
            {next.isTomorrow ? t('common.tomorrow') : t('common.today')} ·{' '}
            {t('prayer.list.athan')} {formatTime12(next.prayer.time, settings.language)}
          </AppText>
        </View>
        {!compact && settings.language !== 'ar' ? (
          <AppText style={[styles.arabic, { color: colors.primary }]}>
            {next.prayer.arabic}
          </AppText>
        ) : null}
      </View>

      <View style={styles.countdownRow}>
        <AppText
          style={[
            styles.countdown,
            { fontSize: compact ? 24 : 32, lineHeight: compact ? 28 : 36 },
          ]}
          numberOfLines={1}
        >
          {countdown.hours}:{countdown.minutes}
        </AppText>
        <AppText
          variant="caption"
          color={colors.textMuted}
          style={styles.countdownSuffix}
          numberOfLines={1}
        >
          {countdown.seconds}
          {t('widget.secShort')}
        </AppText>
      </View>

      {showProgress ? (
        <View style={[styles.track, { backgroundColor: colors.primarySoft }]}>
          <View
            style={[
              styles.fillBar,
              {
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>
      ) : null}

      {showTimes ? (
        <View style={styles.timesRow}>
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {t('prayer.list.iqamah')}{' '}
            <AppText variant="caption" color={colors.text}>
              {next.prayer.iqamah
                ? formatTime12(next.prayer.iqamah, settings.language)
                : '—'}
            </AppText>
          </AppText>
          {rows >= 4 ? (
            <AppText variant="caption" color={colors.primary} numberOfLines={1}>
              {t('home.fullTimetable')}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'space-between' },
  pressed: { opacity: 0.75 },
  loading: { gap: spacing.sm, paddingTop: spacing.xs },
  stack: { gap: 3 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  nameBlock: { flexShrink: 1, gap: 1 },
  prayerName: {
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: -0.5,
  },
  arabic: {
    fontFamily: 'ReemKufi_500Medium',
    fontSize: 17,
    lineHeight: 24,
    flexShrink: 0,
  },
  countdownRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  countdown: {
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: -0.9,
    fontVariant: ['tabular-nums'],
  },
  countdownSuffix: { paddingBottom: 4 },
  track: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  fillBar: { height: '100%', borderRadius: 2 },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});

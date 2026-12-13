import { CalendarDays } from 'lucide-react-native';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/constants/spacing';
import { useNow } from '@/hooks/useNow';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { resolveNextPrayer } from '@/utils/prayer';
import {
  addDaysToKey,
  formatDateLong,
  formatTime12,
  sydneyDateKey,
} from '@/utils/time';
import { AppText } from '../ui/AppText';
import { Skeleton } from '../ui/Skeleton';
import { WIDGET_ROW, WidgetFrame, type WidgetProps } from './WidgetFrame';

/** Today's athan and iqamah list. The row count follows the widget height. */
export function PrayerTimesWidget({ rows, compact }: WidgetProps) {
  const { colors } = useAppTheme();
  const { settings, t } = useSettings();
  const now = useNow(30_000);
  const todayKey = sydneyDateKey(new Date(now));
  const tomorrowKey = addDaysToKey(todayKey, 1);
  const keys = useMemo(() => [todayKey, tomorrowKey], [todayKey, tomorrowKey]);
  const prayer = usePrayerTimes(keys);

  const today = prayer.days.find((day) => day.dateKey === todayKey) ?? null;
  const next = useMemo(
    () => resolveNextPrayer(prayer.days, new Date(now)),
    [prayer.days, now],
  );

  const list = (today?.prayers ?? []).filter(
    (entry) => settings.showSunrise || !entry.isSunrise,
  );
  const height = rows * WIDGET_ROW;
  const available = Math.max(1, Math.floor((height - 58) / 24));
  const visible = list.slice(0, Math.min(compact ? 3 : available, list.length));
  const hidden = list.length - visible.length;

  return (
    <WidgetFrame
      title={t('widget.prayerTimes')}
      icon={CalendarDays}
      height={height}
      compact={compact}
      right={
        !compact ? (
          <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
            {
              today
                ? formatDateLong(today.dateKey, settings.language)
                : t('common.today')
            }
          </AppText>
        ) : null
      }
    >
      {prayer.loading && !today ? (
        <View style={styles.loading}>
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} width="100%" height={13} />
          ))}
        </View>
      ) : visible.length === 0 ? (
        <AppText variant="caption" color={colors.textMuted} numberOfLines={3}>
          {prayer.error ?? 'No timetable for today yet.'}
        </AppText>
      ) : (
        <View style={styles.list}>
          {visible.map((entry) => {
            const active = next?.prayer.key === entry.key && !next?.isTomorrow;
            return (
              <View key={entry.key} style={styles.row}>
                <View style={styles.nameCell}>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: active
                          ? colors.gold
                          : entry.isSunrise
                            ? colors.borderStrong
                            : colors.primary,
                      },
                    ]}
                  />
                  <AppText
                    variant="caption"
                    color={active ? colors.text : colors.textSecondary}
                    numberOfLines={1}
                    style={active ? styles.activeName : undefined}
                  >
                    {entry.name}
                  </AppText>
                </View>
                <AppText
                  variant="caption"
                  color={colors.textMuted}
                  numberOfLines={1}
                  style={styles.time}
                >
                  {formatTime12(entry.time)}
                </AppText>
                <AppText
                  variant="caption"
                  color={colors.text}
                  numberOfLines={1}
                  style={styles.iqamah}
                >
                  {entry.iqamah ? formatTime12(entry.iqamah) : '—'}
                </AppText>
              </View>
            );
          })}
          {hidden > 0 && rows >= 4 ? (
            <AppText
              variant="caption"
              color={colors.textMuted}
              numberOfLines={1}
              style={styles.more}
            >
              +{hidden} more · open the timetable
            </AppText>
          ) : null}
        </View>
      )}
    </WidgetFrame>
  );
}

const styles = StyleSheet.create({
  loading: { gap: 10, paddingTop: spacing.xs },
  list: { gap: 4, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nameCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    minWidth: 0,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
  activeName: { fontFamily: 'Poppins_600SemiBold' },
  time: { width: 54, textAlign: 'right', fontVariant: ['tabular-nums'] },
  iqamah: {
    width: 54,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    fontFamily: 'Poppins_500Medium',
  },
  more: { marginTop: 2 },
});

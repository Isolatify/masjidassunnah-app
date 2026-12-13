import { Fragment, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { DayTimetable, PrayerEntry, PrayerKey } from '@/types';
import { formatTime12 } from '@/utils/time';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { PrayerIcon } from './PrayerIcon';

type PrayerListProps = {
  day: DayTimetable;
  showSunrise: boolean;
  highlightKey?: PrayerKey | null;
  /** Only highlight when the shown day is today. */
  isToday?: boolean;
};

/** The translated name of a prayer row; the feed sends English names. */
export function prayerNameKey(prayer: PrayerEntry): string {
  if (prayer.isJummah) return 'prayer.names.jummah';
  if (prayer.isSunrise) return 'prayer.names.sunrise';
  return `prayer.names.${prayer.key}`;
}

export function PrayerList({
  day,
  showSunrise,
  highlightKey = null,
  isToday = true,
}: PrayerListProps) {
  const { colors } = useAppTheme();
  const { settings, t } = useSettings();
  const prayers = day.prayers.filter(
    (prayer) => showSunrise || !prayer.isSunrise,
  );

  return (
    <Card padded={false}>
      <View style={styles.headerRow}>
        <AppText variant="label" color={colors.textMuted} style={styles.flex}>
          {t('prayer.list.prayer')}
        </AppText>
        <AppText
          variant="label"
          color={colors.textMuted}
          style={styles.timeColumn}
        >
          {t('prayer.athan')}
        </AppText>
        <AppText
          variant="label"
          color={colors.textMuted}
          style={styles.timeColumn}
        >
          {t('prayer.iqamah')}
        </AppText>
      </View>

      {prayers.map((prayer, index) => (
        <Fragment key={`${prayer.key}-${prayer.name}`}>
          <PrayerRow
            prayer={prayer}
            highlight={isToday && highlightKey === prayer.key && !prayer.isSunrise}
            language={settings.language}
            label={t(prayerNameKey(prayer))}
          />
          {index < prayers.length - 1 ? (
            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />
          ) : null}
        </Fragment>
      ))}
    </Card>
  );
}

function PrayerRow({
  prayer,
  highlight,
  language,
  label,
}: {
  prayer: PrayerEntry;
  highlight: boolean;
  language: ReturnType<typeof useSettings>['settings']['language'];
  label: string;
}) {
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const tint = highlight ? colors.primary : colors.text;
  const iconTint = prayer.isSunrise ? colors.gold : colors.primary;

  // The next prayer breathes gently, so the row you are waiting for is alive.
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!highlight || reduceMotion) {
      pulse.value = withTiming(1, { duration: 160 });
      return;
    }
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, {
          duration: 900,
          easing: Easing.inOut(Easing.quad),
        }),
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [highlight, reduceMotion, pulse]);

  const tileStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View
      style={[
        styles.row,
        highlight ? { backgroundColor: colors.primarySoft } : null,
      ]}
    >
      <Animated.View
        style={[
          styles.iconTile,
          {
            backgroundColor: highlight ? colors.surface : colors.surfaceMuted,
          },
          tileStyle,
        ]}
      >
        <PrayerIcon
          prayerKey={prayer.key}
          size={17}
          color={highlight ? colors.primary : iconTint}
        />
      </Animated.View>
      <View style={styles.nameBlock}>
        <View style={styles.nameRow}>
          <AppText variant="bodyMedium" color={tint}>
            {label}
          </AppText>
          {highlight ? (
            <View
              style={[styles.nextDot, { backgroundColor: colors.primary }]}
            />
          ) : null}
        </View>
        {(prayer.isJummah ? 'الجمعة' : prayer.arabic) !== label ? (
          <AppText
            variant="arabic"
            color={colors.textMuted}
            style={styles.arabic}
          >
            {prayer.isJummah ? 'الجمعة' : prayer.arabic}
          </AppText>
        ) : null}
      </View>
      <AppText
        variant="smallMedium"
        color={tint}
        style={[styles.timeColumn, styles.timeText]}
      >
        {formatTime12(prayer.time, language)}
      </AppText>
      <AppText
        variant="small"
        color={highlight ? colors.primary : colors.textMuted}
        style={[styles.timeColumn, styles.timeText]}
      >
        {prayer.iqamah ? formatTime12(prayer.iqamah, language) : '—'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: 13,
    gap: spacing.md,
  },
  iconTile: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameBlock: { flex: 1, gap: 1 },
  arabic: { fontSize: 13, lineHeight: 21 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nextDot: { width: 5, height: 5, borderRadius: 3 },
  timeColumn: { width: 66 },
  timeText: { textAlign: 'right', fontVariant: ['tabular-nums'] },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing.base + 34 + spacing.md,
    marginRight: spacing.base,
  },
});

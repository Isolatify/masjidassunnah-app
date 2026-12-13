import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from '../ui/PressableScale';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import {
  formatDateRange,
  formatWeekdayShort,
  parseDateKey,
  weekKeys,
} from '@/utils/time';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { IconButton } from '../ui/IconButton';

type WeekStripProps = {
  weekStart: string;
  selectedKey: string;
  todayKey: string;
  onSelect: (dateKey: string) => void;
  onChangeWeek: (direction: -1 | 1) => void;
};

export function WeekStrip({
  weekStart,
  selectedKey,
  todayKey,
  onSelect,
  onChangeWeek,
}: WeekStripProps) {
  const { colors } = useAppTheme();
  const { settings, t } = useSettings();
  const days = weekKeys(weekStart, 7);
  const weekEnd = days[days.length - 1];

  return (
    <Card padded={false}>
      <View style={styles.header}>
        <IconButton
          icon={ChevronLeft}
          onPress={() => onChangeWeek(-1)}
          accessibilityLabel={t('prayer.previousWeek')}
          size={32}
          iconSize={17}
          tone="ghost"
        />
        <View style={styles.headerLabel}>
          <AppText variant="smallMedium">
            {formatDateRange(weekStart, weekEnd, settings.language)}
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {parseDateKey(weekStart).year} · {t('prayer.weekCaption')}
          </AppText>
        </View>
        <IconButton
          icon={ChevronRight}
          onPress={() => onChangeWeek(1)}
          accessibilityLabel={t('prayer.nextWeek')}
          size={32}
          iconSize={17}
          tone="ghost"
        />
      </View>

      <View style={styles.daysRow}>
        {days.map((dateKey) => (
          <DayCell
            key={dateKey}
            dateKey={dateKey}
            selected={dateKey === selectedKey}
            isToday={dateKey === todayKey}
            language={settings.language}
            label={t('prayer.dayLabel')}
            onSelect={onSelect}
            activeColor={colors.primary}
            onColor={colors.onPrimary}
            gold={colors.gold}
            mutedColor={colors.textMuted}
            textColor={colors.text}
          />
        ))}
      </View>
    </Card>
  );
}

function DayCell({
  dateKey,
  selected,
  isToday,
  language,
  label,
  onSelect,
  activeColor,
  onColor,
  gold,
  mutedColor,
  textColor,
}: {
  dateKey: string;
  selected: boolean;
  isToday: boolean;
  language: ReturnType<typeof useSettings>['settings']['language'];
  label: string;
  onSelect: (dateKey: string) => void;
  activeColor: string;
  onColor: string;
  gold: string;
  mutedColor: string;
  textColor: string;
}) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(selected ? 1 : 0);
  const { day } = parseDateKey(dateKey);
  const weekday = formatWeekdayShort(dateKey, language);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withTiming(selected ? 1 : 0, {
          duration: 220,
          easing: Easing.out(Easing.cubic),
        });
  }, [selected, reduceMotion, progress]);

  const pillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['rgba(0,0,0,0)', activeColor],
    ),
    opacity: 0.55 + progress.value * 0.45,
  }));

  return (
    <PressableScale
      onPress={() => onSelect(dateKey)}
      scaleTo={0.9}
      accessibilityRole="button"
      accessibilityLabel={`${weekday} ${day}, ${label}`}
      accessibilityState={{ selected }}
      style={styles.dayCell}
    >
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.pill, pillStyle]}
      />
      <AppText
        variant="caption"
        color={selected ? 'rgba(255,255,255,0.72)' : mutedColor}
        style={styles.weekday}
        numberOfLines={1}
      >
        {weekday}
      </AppText>
      <AppText
        variant="smallMedium"
        color={selected ? onColor : textColor}
        style={styles.dayNumber}
      >
        {day}
      </AppText>
      <View
        style={[
          styles.dot,
          {
            backgroundColor: isToday
              ? selected
                ? '#C7A84B'
                : gold
              : 'transparent',
          },
        ]}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  headerLabel: { alignItems: 'center', gap: 1, flexShrink: 1 },
  daysRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xs,
    gap: 2,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: radius.md,
    gap: 1,
  },
  pill: {
    borderRadius: radius.md,
  },
  weekday: {
    fontSize: 9.5,
    fontWeight: '400',
    letterSpacing: 0.3,
  },
  dayNumber: { fontSize: 15, lineHeight: 20 },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 1,
  },
});

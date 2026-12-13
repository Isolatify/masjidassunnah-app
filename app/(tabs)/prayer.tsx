import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  CloudOff,
  MapPin,
  MoonStar,
  RefreshCw,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PrayerList } from '@/components/prayer/PrayerList';
import { WeekStrip } from '@/components/prayer/WeekStrip';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { SITE } from '@/constants/config';
import { formatString } from '@/constants/i18n';
import { radius, spacing } from '@/constants/spacing';
import { useNow } from '@/hooks/useNow';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import {
  addDaysToKey,
  countdownParts,
  formatCountdown,
  formatDateLong,
  formatTime12,
  relativeDayLabel,
  sydneyDateKey,
  startOfWeekKey,
  weekKeys,
} from '@/utils/time';
import { resolveNextPrayer } from '@/utils/prayer';
import type { PrayerEntry } from '@/types';

/** Prayer names follow the app language; the timetable itself is English. */
function prayerName(
  entry: PrayerEntry,
  t: (key: string) => string,
): string {
  const key = entry.isJummah ? 'jummah' : entry.key;
  const value = t(`prayer.names.${key}`);
  return value === `prayer.names.${key}` ? entry.name : value;
}

export default function PrayerScreen() {
  const { colors } = useAppTheme();
  const { settings, t } = useSettings();
  const language = settings.language;
  const now = useNow(1000);
  const router = useRouter();

  const todayKey = sydneyDateKey(new Date(now));
  const tomorrowKey = addDaysToKey(todayKey, 1);
  const [weekStart, setWeekStart] = useState(() => startOfWeekKey(todayKey));
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const allKeys = useMemo(
    () =>
      Array.from(
        new Set([...weekKeys(weekStart, 7), todayKey, tomorrowKey]),
      ),
    [weekStart, todayKey, tomorrowKey],
  );

  const prayer = usePrayerTimes(allKeys);
  const storedDay =
    prayer.days.find((day) => day.dateKey === selectedKey) ?? null;
  // Saved (cached) days are hidden when offline times are turned off.
  const selectedDay =
    storedDay && (!storedDay.fromCache || settings.offlinePrayerTimes)
      ? storedDay
      : null;
  const next = useMemo(
    () => resolveNextPrayer(prayer.days, new Date(now)),
    [prayer.days, now],
  );
  const isToday = selectedKey === todayKey;

  const changeWeek = (direction: -1 | 1) => {
    const nextStart = addDaysToKey(weekStart, direction * 7);
    const candidates = weekKeys(nextStart, 7);
    const range = prayer.range;
    const visible = candidates.filter(
      (key) => !range || (key >= range.from && key <= range.to),
    );
    if (visible.length === 0) return;
    setWeekStart(nextStart);
    setSelectedKey(direction === 1 ? visible[0] : visible[visible.length - 1]);
  };

  const goToToday = () => {
    setWeekStart(startOfWeekKey(todayKey));
    setSelectedKey(todayKey);
  };

  const selectDay = (dateKey: string) => {
    setSelectedKey(dateKey);
  };

  return (
    <Screen
      refreshing={prayer.refreshing}
      onRefresh={prayer.refresh}
      contentStyle={styles.content}
    >
      <View style={styles.topRow}>
        <View style={styles.headerText}>
          <AppText variant="label" color={colors.primary}>
            {t('prayer.eyebrow')}
          </AppText>
          <AppText variant="title" style={styles.title}>
            {t('prayer.heading')}
          </AppText>
        </View>
        {!isToday ? (
          <Pressable
            onPress={goToToday}
            accessibilityRole="button"
            accessibilityLabel={t('prayer.jumpToday')}
            style={({ pressed }) => [
              styles.todayButton,
              { borderColor: colors.primaryBorder, backgroundColor: colors.surface },
              pressed ? { opacity: 0.7 } : null,
            ]}
          >
            <AppText
              variant="caption"
              color={colors.primary}
              numberOfLines={1}
              allowFontScaling={false}
              style={styles.todayButtonText}
            >
              {t('prayer.today')}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.locationRow}>
        <MapPin size={13} color={colors.gold} strokeWidth={1.9} />
        <AppText variant="caption" color={colors.textMuted}>
          {SITE.name} · {SITE.city}, {SITE.region}
        </AppText>
      </View>

      {prayer.loading && !selectedDay ? (
        <Skeleton width="100%" height={96} radiusValue={radius.xl} style={styles.loadingBlock} />
      ) : isToday && next ? (
        <Reveal delay={60} offset={20}>
          <CountdownBanner
            name={prayerName(next.prayer, t)}
            target={next.target}
            now={now}
            phaseLabel={
              next.phase === 'iqamah'
                ? t('prayer.list.iqamah')
                : t('prayer.list.athan')
            }
            phaseTime={
              next.phase === 'iqamah'
                ? (next.prayer.iqamah ?? next.prayer.time)
                : next.prayer.time
            }
            isTomorrow={next.isTomorrow}
          />
        </Reveal>
      ) : null}

      {prayer.stale && !prayer.loading ? (
        <Pressable
          onPress={prayer.refresh}
          accessibilityRole="button"
          accessibilityLabel={t('prayer.refreshA11y')}
          style={({ pressed }) => [
            styles.staleNote,
            pressed ? { opacity: 0.7 } : null,
          ]}
        >
          <CloudOff size={13} color={colors.textMuted} strokeWidth={1.8} />
          <AppText variant="caption" color={colors.textMuted}>
            {t('prayer.showingSaved')}
          </AppText>
          <RefreshCw size={12} color={colors.primary} strokeWidth={2} />
          <AppText variant="caption" color={colors.primary}>
            {t('common.refresh')}
          </AppText>
        </Pressable>
      ) : null}

      <Reveal delay={120}>
        <SectionHeader title={t('prayer.weekly')} style={styles.section} />
        <WeekStrip
          weekStart={weekStart}
          selectedKey={selectedKey}
          todayKey={todayKey}
          onSelect={selectDay}
          onChangeWeek={changeWeek}
        />
      </Reveal>

      <Reveal delay={170} style={styles.selectedHeader}>
        <View style={styles.selectedText}>
          <AppText variant="heading">
            {formatDateLong(selectedKey, language)}
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {selectedDay?.hijri ??
              relativeDayLabel(selectedKey, todayKey, language)}
          </AppText>
        </View>
        {isToday ? (
          <View style={[styles.todayBadge, { backgroundColor: colors.primarySoft }]}>
            <AppText variant="caption" color={colors.primary} numberOfLines={1}>
              {t('prayer.today')}
            </AppText>
          </View>
        ) : null}
      </Reveal>

      <Reveal delay={210}>
      {prayer.loading && !selectedDay ? (
        <View style={styles.listSkeleton}>
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <View key={row} style={styles.skeletonRow}>
              <Skeleton width={34} height={34} radiusValue={radius.sm} />
              <Skeleton width={90} height={13} />
              <View style={styles.skeletonTimes}>
                <Skeleton width={54} height={12} />
                <Skeleton width={54} height={12} />
              </View>
            </View>
          ))}
        </View>
      ) : selectedDay ? (
        <PrayerList
          day={selectedDay}
          showSunrise={settings.showSunrise}
          highlightKey={next?.prayer.key}
          isToday={isToday}
        />
      ) : prayer.error ? (
        <EmptyState
          icon={CloudOff}
          title={t('prayer.unavailable')}
          message={prayer.error}
          actionLabel={t('common.tryAgain')}
          onAction={prayer.refresh}
        />
      ) : (
        <EmptyState
          icon={CloudOff}
          title={t('prayer.noTimetable')}
          message={t('prayer.noTimetableBody')}
          actionLabel={t('common.refresh')}
          onAction={prayer.refresh}
        />
      )}
      </Reveal>

      {selectedDay?.jummah ? (
        <Reveal delay={250}>
        <Card tone="goldSoft" style={styles.jummahCard}>
          <View style={styles.jummahRow}>
            <View style={[styles.jummahIcon, { backgroundColor: colors.surface }]}>
              <MoonStar size={18} color={colors.gold} strokeWidth={1.9} />
            </View>
            <View style={styles.jummahText}>
              <AppText variant="smallMedium">
                {t('prayer.jummahKhutbah')}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {selectedDay.jummah.iqamah
                  ? formatString(t('prayer.iqamahAt'), {
                      time: formatTime12(selectedDay.jummah.iqamah, language),
                    })
                  : t('prayer.everyFriday')}
              </AppText>
            </View>
            <AppText variant="subheading" color={colors.primary}>
              {formatTime12(selectedDay.jummah.time, language)}
            </AppText>
          </View>
        </Card>
        </Reveal>
      ) : null}

    </Screen>
  );
}

function CountdownBanner({
  name,
  target,
  now,
  phaseLabel,
  phaseTime,
  isTomorrow,
}: {
  name: string;
  target: Date;
  now: number;
  phaseLabel: string;
  phaseTime: string;
  isTomorrow: boolean;
}) {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(1);
  const parts = countdownParts(target, now);
  const countdown = formatCountdown(parts);

  // A small spring when the seconds tick, so the count reads as live.
  useEffect(() => {
    if (reduceMotion) return;
    pulse.value = withSequence(
      withTiming(1.045, { duration: 110, easing: Easing.out(Easing.quad) }),
      withSpring(1, { damping: 14, stiffness: 220 }),
    );
  }, [parts.seconds, reduceMotion, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <LinearGradient
      colors={[colors.heroFrom, colors.heroTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.countdown}
    >
      <View style={styles.countdownRow}>
        <View style={styles.countdownText}>
          <AppText variant="label" color="rgba(255,255,255,0.66)">
            {isTomorrow ? t('prayer.nextTomorrow') : t('prayer.next')}
          </AppText>
          <AppText style={styles.countdownName}>{name}</AppText>
          <AppText variant="caption" color="rgba(255,255,255,0.7)">
            {phaseLabel} {t('prayer.at')}{' '}
            {formatTime12(phaseTime, settings.language)}
          </AppText>
        </View>
        <Animated.View style={[styles.countdownValue, pulseStyle]}>
          <AppText style={styles.countdownNumber}>
            {countdown.hours}:{countdown.minutes}
          </AppText>
          <AppText variant="caption" color="rgba(255,255,255,0.62)">
            {formatString(t('prayer.remaining'), { seconds: countdown.seconds })}
          </AppText>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 0 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: { gap: 2 },
  title: { marginTop: 2 },
  todayButton: {
    minWidth: 74,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginBottom: 4,
  },
  todayButtonText: {
    includeFontPadding: false,
    textAlign: 'center',
    fontSize: 11.5,
    lineHeight: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  loadingBlock: { marginBottom: spacing.base },
  countdown: {
    borderRadius: radius.xl,
    padding: spacing.base + 2,
    marginBottom: spacing.xs,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  countdownText: { gap: 2, flexShrink: 1 },
  countdownName: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: '#FFFFFF',
  },
  countdownValue: { alignItems: 'flex-end' },
  countdownNumber: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  staleNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  section: { marginTop: spacing.xl },
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  selectedText: { gap: 2, flexShrink: 1 },
  todayBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
  },
  listSkeleton: {
    backgroundColor: 'transparent',
    gap: 18,
    padding: spacing.base,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  skeletonTimes: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.lg },
  jummahCard: { marginTop: spacing.base },
  jummahRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  jummahIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jummahText: { flex: 1, gap: 1 },
  infoCard: { marginTop: spacing.base },
  infoRow: { flexDirection: 'row', gap: spacing.md },
  infoText: { flex: 1, gap: 4 },
  infoBody: { lineHeight: 17 },
  infoLink: { marginTop: spacing.xs, fontFamily: 'Poppins_500Medium' },
});

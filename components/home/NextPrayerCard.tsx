import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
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
import { radius, spacing } from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { DayTimetable, NextPrayerInfo } from '@/types';
import { countdownParts, formatCountdown, formatTime12 } from '@/utils/time';
import { prayerProgress } from '@/utils/prayer';
import { AppText } from '../ui/AppText';

type NextPrayerCardProps = {
  next: NextPrayerInfo | null;
  today: DayTimetable | null;
  now: number;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

export function NextPrayerCard({
  next,
  today,
  now,
  loading,
  error,
  onRetry,
}: NextPrayerCardProps) {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();

  return (
    <LinearGradient
      colors={[colors.heroFrom, colors.heroTo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View pointerEvents="none" style={styles.glow} />

      {loading ? (
        <HeroSkeleton />
      ) : next ? (
        <HeroContent next={next} today={today} now={now} />
      ) : (
        <View style={styles.unavailable}>
          <AppText
            variant="heading"
            color="#FFFFFF"
            style={styles.unavailableTitle}
          >
            {t('prayer.unavailable')}
          </AppText>
          <AppText variant="small" color="rgba(255,255,255,0.72)">
            {error ?? t('home.offlineOn')}
          </AppText>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel={t('common.tryAgain')}
            style={({ pressed }) => [
              styles.retry,
              pressed ? { opacity: 0.7, transform: [{ scale: 0.97 }] } : null,
            ]}
          >
            <AppText variant="smallMedium" color="#FFFFFF">
              {t('common.tryAgain')}
            </AppText>
          </Pressable>
        </View>
      )}
    </LinearGradient>
  );
}

function HeroContent({
  next,
  today,
  now,
}: {
  next: NextPrayerInfo;
  today: DayTimetable | null;
  now: number;
}) {
  const { t, settings } = useSettings();
  const language = settings.language;
  const reduceMotion = useReducedMotion();
  const parts = countdownParts(next.target, now);
  const countdown = formatCountdown(parts);
  const progress = prayerProgress(next, today, now);
  const pulse = useSharedValue(1);

  // The countdown ticks: a tiny spring on each second keeps it live.
  useEffect(() => {
    if (reduceMotion) return;
    pulse.value = withSequence(
      withTiming(1.03, { duration: 100, easing: Easing.out(Easing.quad) }),
      withSpring(1, { damping: 14, stiffness: 240 }),
    );
  }, [parts.seconds, pulse, reduceMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.content}>
      <View style={styles.topRow}>
        <View style={styles.eyebrowRow}>
          <View style={styles.goldRule} />
          <AppText variant="label" color="rgba(255,255,255,0.72)">
            {next.phase === 'iqamah' ? t('home.iqamahIn') : t('prayer.next')}
          </AppText>
        </View>
        <View style={styles.whenPill}>
          <AppText
            variant="caption"
            color="rgba(255,255,255,0.92)"
            style={styles.whenText}
            numberOfLines={1}
          >
            {next.isTomorrow ? t('common.tomorrow') : t('common.today')}
          </AppText>
        </View>
      </View>

      <View style={styles.nameRow}>
        <AppText style={styles.prayerName}>
          {settings.language === 'en'
            ? next.prayer.name
            : t(
                next.prayer.isJummah
                  ? 'prayer.names.jummah'
                  : next.prayer.isSunrise
                    ? 'prayer.names.sunrise'
                    : `prayer.names.${next.prayer.key}`,
              )}
        </AppText>
        {settings.language !== 'ar' ? (
          <AppText style={styles.arabic}>{next.prayer.arabic}</AppText>
        ) : null}
      </View>

      <Animated.View
        style={[styles.countdownRow, pulseStyle]}
        accessibilityLabel={`${next.prayer.name} ${parts.hours}:${parts.minutes}:${parts.seconds}`}
      >
        <CountdownBlock value={countdown.hours} label={t('home.hours')} />
        <AppText style={styles.colon}>:</AppText>
        <CountdownBlock value={countdown.minutes} label={t('home.minutes')} />
        <AppText style={styles.colon}>:</AppText>
        <CountdownBlock value={countdown.seconds} label={t('home.seconds')} />
      </Animated.View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round(progress * 100)}%` },
          ]}
        />
      </View>

      <View style={styles.timesRow}>
        <View style={styles.timeBlock}>
          <AppText variant="caption" color="rgba(255,255,255,0.66)">
            {t('prayer.list.athan')}
          </AppText>
          <AppText style={styles.timeValue}>
            {formatTime12(next.prayer.time, language)}
          </AppText>
        </View>
        <View style={styles.verticalRule} />
        <View style={styles.timeBlock}>
          <AppText variant="caption" color="rgba(255,255,255,0.66)">
            {t('prayer.list.iqamah')}
          </AppText>
          <AppText style={styles.timeValue}>
            {next.prayer.iqamah
              ? formatTime12(next.prayer.iqamah, language)
              : '—'}
          </AppText>
        </View>
      </View>
    </View>
  );
}

function CountdownBlock({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.countdownBlock}>
      <AppText style={styles.countdownValue}>{value}</AppText>
      <AppText variant="caption" color="rgba(255,255,255,0.6)" style={styles.countdownLabel}>
        {label}
      </AppText>
    </View>
  );
}

function HeroSkeleton() {
  return (
    <View style={styles.content}>
      <View style={styles.topRow}>
        <View style={[styles.skeletonBar, { width: 96, height: 10 }]} />
        <View style={[styles.skeletonBar, { width: 54, height: 20 }]} />
      </View>
      <View style={[styles.skeletonBar, { width: 160, height: 30, marginTop: 18 }]} />
      <View style={[styles.skeletonBar, { width: 230, height: 38, marginTop: 18 }]} />
      <View style={[styles.skeletonBar, { width: '100%', height: 3, marginTop: 22 }]} />
      <View style={[styles.skeletonBar, { width: 150, height: 16, marginTop: 22 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius['2xl'],
    padding: spacing.lg + 2,
    overflow: 'hidden',
    minHeight: 236,
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(199,168,75,0.22)',
    top: -110,
    right: -70,
  },
  content: { gap: 0 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  goldRule: {
    width: 18,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(199,168,75,0.9)',
  },
  whenPill: {
    minWidth: 66,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  whenText: {
    fontSize: 11,
    lineHeight: 18,
    includeFontPadding: false,
    textAlign: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  prayerName: {
    fontFamily: fonts.semibold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: '#FFFFFF',
  },
  arabic: {
    fontFamily: fonts.arabicMedium,
    fontSize: 19,
    lineHeight: 30,
    color: 'rgba(255,255,255,0.6)',
    paddingBottom: 2,
  },
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  countdownBlock: { alignItems: 'flex-start' },
  countdownValue: {
    fontFamily: fonts.semibold,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  countdownLabel: {
    marginTop: -2,
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  colon: {
    fontFamily: fonts.regular,
    fontSize: 30,
    lineHeight: 40,
    color: 'rgba(255,255,255,0.35)',
    marginHorizontal: 8,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#C7A84B',
  },
  timesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.base,
    gap: spacing.lg,
  },
  timeBlock: { gap: 2 },
  timeValue: {
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  verticalRule: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  skeletonBar: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 6,
  },
  unavailable: { gap: spacing.sm, paddingVertical: spacing.sm },
  unavailableTitle: {
    fontFamily: fonts.semibold,
    fontSize: 22,
    lineHeight: 28,
    color: '#FFFFFF',
  },
  retry: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.32)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
});

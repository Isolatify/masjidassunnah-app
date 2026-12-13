import { useRouter } from 'expo-router';
import { CalendarX, CloudOff, RefreshCw } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { EventCard } from '@/components/events/EventCard';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { PressableScale } from '@/components/ui/PressableScale';
import { Reveal } from '@/components/ui/Reveal';
import { Screen } from '@/components/ui/Screen';
import { Skeleton } from '@/components/ui/Skeleton';
import { spacing } from '@/constants/spacing';
import {
  AUDIENCE_COLORS,
  AUDIENCE_FILTERS,
  audienceFilterLabel,
  matchesAudienceFilter,
} from '@/utils/events';
import type { EventAudienceFilter } from '@/types';
import { useEvents } from '@/hooks/useEvents';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

const FILTER_COLORS: Record<EventAudienceFilter, { color: string; soft: string }> =
  {
    all: AUDIENCE_COLORS.brothers,
    brothers: AUDIENCE_COLORS.brothers,
    sisters: AUDIENCE_COLORS.sisters,
    'youth-children': AUDIENCE_COLORS.youth,
  };

const fill = (template: string, values: Record<string, string>): string =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, value),
    template,
  );

export default function EventsScreen() {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const router = useRouter();
  const events = useEvents();
  const reduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<EventAudienceFilter>('all');
  const language = settings.language;

  const filtered = useMemo(
    () =>
      events.events.filter((event) =>
        matchesAudienceFilter(event, activeFilter),
      ),
    [events.events, activeFilter],
  );

  const activeLabel = audienceFilterLabel(activeFilter, language);

  return (
    <Screen refreshing={events.refreshing} onRefresh={events.refresh}>
      <Reveal delay={reduceMotion ? 0 : 30}>
        <View style={styles.header}>
          <AppText variant="label" color={colors.primary}>
            {t('events.eyebrow')}
          </AppText>
          <AppText variant="title" style={styles.title}>
            {t('events.title')}
          </AppText>
          <AppText variant="small" color={colors.textMuted} style={styles.subtitle}>
            {t('events.subtitle')}
          </AppText>
        </View>
      </Reveal>

      <Reveal delay={reduceMotion ? 0 : 90}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          style={styles.chipsScroll}
        >
          {AUDIENCE_FILTERS.map((filter) => (
            <FilterChip
              key={filter.id}
              label={audienceFilterLabel(filter.id, language)}
              selected={activeFilter === filter.id}
              accent={FILTER_COLORS[filter.id]}
              reduceMotion={reduceMotion}
              onPress={() => setActiveFilter(filter.id)}
            />
          ))}
        </ScrollView>
      </Reveal>

      {events.stale && !events.loading ? (
        <PressableScale
          onPress={events.refresh}
          scaleTo={0.97}
          accessibilityRole="button"
          accessibilityLabel={t('events.a11y.refresh')}
          style={styles.staleNote}
        >
          <CloudOff size={13} color={colors.textMuted} strokeWidth={1.8} />
          <AppText variant="caption" color={colors.textMuted}>
            {t('events.stale')}
          </AppText>
          <RefreshCw size={12} color={colors.primary} strokeWidth={2} />
          <AppText variant="caption" color={colors.primary}>
            {t('events.refresh')}
          </AppText>
        </PressableScale>
      ) : null}

      {events.loading ? (
        <View style={styles.list}>
          <EventSkeleton />
          <EventSkeleton />
        </View>
      ) : events.error && events.events.length === 0 ? (
        <EmptyState
          icon={CloudOff}
          title={t('events.unavailable.title')}
          message={t('events.unavailable.message')}
          actionLabel={t('common.tryAgain')}
          onAction={events.refresh}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title={
            activeFilter === 'all'
              ? t('events.empty.title')
              : fill(t('events.emptyFiltered.title'), { group: activeLabel })
          }
          message={
            activeFilter === 'all'
              ? t('events.empty.message')
              : t('events.emptyFiltered.message')
          }
          actionLabel={
            activeFilter === 'all' ? undefined : t('events.showAll')
          }
          onAction={
            activeFilter === 'all' ? undefined : () => setActiveFilter('all')
          }
        />
      ) : (
        <>
          <AppText
            variant="caption"
            color={colors.textMuted}
            style={styles.count}
          >
            {fill(
              t(
                filtered.length === 1
                  ? 'events.countOne'
                  : 'events.countMany',
              ),
              { count: String(filtered.length) },
            )}
          </AppText>
          <View style={styles.list}>
            {filtered.map((event, index) => (
              // Only the first cards stagger; long lists stay cheap.
              <Reveal
                key={event.id}
                delay={
                  reduceMotion ? 0 : 140 + Math.min(index, 4) * 55
                }
                offset={reduceMotion ? 0 : 14}
              >
                <EventCard
                  event={event}
                  onPress={() => router.push(`/event/${event.id}`)}
                />
              </Reveal>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

/** The selected chip springs forward, so the switch reads as a move. */
function FilterChip({
  label,
  selected,
  accent,
  onPress,
  reduceMotion,
}: {
  label: string;
  selected: boolean;
  accent: { color: string; soft: string };
  onPress: () => void;
  reduceMotion: boolean;
}) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = 1;
      return;
    }
    scale.value = withSpring(selected ? 1.06 : 1, {
      damping: 15,
      stiffness: 240,
    });
  }, [selected, reduceMotion, scale]);

  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animated}>
      <Chip
        label={label}
        selected={selected}
        accent={accent}
        onPress={onPress}
      />
    </Animated.View>
  );
}

function EventSkeleton() {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.skeleton,
        { borderColor: colors.border, backgroundColor: colors.surface },
      ]}
    >
      <Skeleton width="100%" height={176} radiusValue={0} />
      <View style={styles.skeletonBody}>
        <Skeleton width="72%" height={17} />
        <Skeleton width="92%" height={11} />
        <Skeleton width="48%" height={10} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 3 },
  title: { marginTop: 1 },
  subtitle: { marginTop: 4, maxWidth: 320 },
  chipsScroll: {
    marginTop: spacing.lg,
    marginHorizontal: -spacing.lg,
    flexGrow: 0,
    height: 50,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  count: { marginTop: spacing.base, marginBottom: spacing.md },
  list: { gap: spacing.base, marginTop: spacing.base },
  staleNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
  },
  skeleton: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  skeletonBody: { padding: spacing.base, gap: spacing.sm },
});

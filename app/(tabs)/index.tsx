import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  CalendarX,
  CloudOff,
  Compass,
  Megaphone,
  RefreshCw,
  Settings,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { EventCard } from '@/components/events/EventCard';
import { HadithCard } from '@/components/home/HadithCard';
import { NextPrayerCard } from '@/components/home/NextPrayerCard';
import { QuickAccess } from '@/components/home/QuickAccess';
import { SilentMosqueBanner } from '@/components/home/SilentMosqueBanner';
import { PrayerList } from '@/components/prayer/PrayerList';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Reveal } from '@/components/ui/Reveal';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { WidgetStrip } from '@/components/widgets/WidgetBoard';
import { SITE } from '@/constants/config';
import { radius, spacing } from '@/constants/spacing';
import { useEvents } from '@/hooks/useEvents';
import { useNow } from '@/hooks/useNow';
import { usePrayerTimes } from '@/hooks/usePrayerTimes';
import { useSilentMosque } from '@/hooks/useSilentMosque';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import {
  addDaysToKey,
  formatDateLong,
  formatTime12,
  sydneyDateKey,
  weekdayIndex,
} from '@/utils/time';
import { resolveNextPrayer } from '@/utils/prayer';

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { settings, widgets, t } = useSettings();
  const now = useNow(1000);
  const silent = useSilentMosque();
  const language = settings.language;

  const todayKey = sydneyDateKey(new Date(now));
  const tomorrowKey = addDaysToKey(todayKey, 1);
  const nextFridayKey = addDaysToKey(
    todayKey,
    (5 - weekdayIndex(todayKey) + 7) % 7,
  );
  const dateKeys = useMemo(
    () => Array.from(new Set([todayKey, tomorrowKey, nextFridayKey])),
    [todayKey, tomorrowKey, nextFridayKey],
  );

  const prayer = usePrayerTimes(dateKeys);
  const events = useEvents();

  const todayRaw = prayer.days.find((day) => day.dateKey === todayKey) ?? null;
  // "Show prayer times when offline" off means cached days are hidden.
  const today =
    todayRaw && (!todayRaw.fromCache || settings.offlinePrayerTimes)
      ? todayRaw
      : null;
  const friday = prayer.days.find((day) => day.dateKey === nextFridayKey) ?? null;
  const next = useMemo(
    () => resolveNextPrayer(prayer.days, new Date(now)),
    [prayer.days, now],
  );

  const announcement = events.events.find(
    (event) => event.category === 'announcement',
  );
  const homeEvents = events.events
    .filter((event) => event.category !== 'announcement')
    .slice(0, 2);

  const firstName = settings.firstName.trim();
  const greeting = firstName
    ? `${t('greeting')}, ${firstName}`
    : t('greeting');

  return (
    <Screen
      refreshing={prayer.refreshing || events.refreshing}
      onRefresh={() => {
        prayer.refresh();
        events.refresh();
      }}
      contentStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Image
            source={
              isDark
                ? require('@/assets/images/logo-mark-dark.png')
                : require('@/assets/images/logo-mark-light.png')
            }
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel="Masjid As-Sunnah logo"
          />
          <View>
            <AppText style={styles.wordmark}>Masjid As-Sunnah</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {SITE.city} · Sydney
            </AppText>
          </View>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon={Compass}
            onPress={() => router.push('/qibla')}
            accessibilityLabel={t('home.openQibla')}
          />
          <IconButton
            icon={Settings}
            onPress={() => router.push('/settings')}
            accessibilityLabel={t('home.openSettings')}
          />
        </View>
      </View>

      <Reveal delay={40} style={styles.greeting}>
        <AppText variant="label" color={colors.primary} numberOfLines={2}>
          {greeting}
        </AppText>
        <AppText variant="title" style={styles.date}>
          {formatDateLong(todayKey, language)}
        </AppText>
        <AppText variant="small" color={colors.textMuted} style={styles.subDate}>
          {today?.hijri ?? t('home.prayerFallback')}
        </AppText>
      </Reveal>

      <SilentMosqueBanner
        inside={silent.inside}
        distance={silent.distance}
        nearbyName={silent.nearbyName}
        checking={silent.checking}
        locationDenied={silent.locationDenied}
      />

      <Reveal delay={110} offset={20}>
        <NextPrayerCard
          next={next}
          today={today}
          now={now}
          loading={prayer.loading}
          error={prayer.error}
          onRetry={prayer.refresh}
        />
      </Reveal>

      {prayer.stale && !prayer.loading && settings.offlinePrayerTimes ? (
        <Pressable
          onPress={prayer.refresh}
          accessibilityRole="button"
          accessibilityLabel={t('home.refreshA11y')}
          style={({ pressed }) => [
            styles.staleNote,
            pressed ? { opacity: 0.7 } : null,
          ]}
        >
          <CloudOff size={13} color={colors.textMuted} strokeWidth={1.8} />
          <AppText variant="caption" color={colors.textMuted}>
            {t('home.showingSaved')}
          </AppText>
          <RefreshCw size={12} color={colors.primary} strokeWidth={2} />
          <AppText variant="caption" color={colors.primary}>
            {t('common.refresh')}
          </AppText>
        </Pressable>
      ) : null}

      <SectionHeader
        title={t('section.todayPrayer')}
        actionLabel={t('home.fullTimetable')}
        onAction={() => router.push('/prayer')}
        style={styles.section}
      />

      <Reveal delay={170}>
        {prayer.loading && !today ? (
          <PrayerListSkeleton />
        ) : today ? (
          <PrayerList
            day={today}
            showSunrise={settings.showSunrise}
            highlightKey={next?.prayer.key}
            isToday
          />
        ) : (
          <EmptyState
            icon={CloudOff}
            title={t('home.timetableUnavailable')}
            message={
              settings.offlinePrayerTimes
                ? t('home.offlineOn')
                : t('home.offlineOff')
            }
            actionLabel={t('common.tryAgain')}
            onAction={prayer.refresh}
            compact
          />
        )}
      </Reveal>

      <SectionHeader
        title={t('section.quickAccess')}
        style={styles.section}
      />
      <Reveal delay={220}>
        <QuickAccess />
      </Reveal>

      {settings.widgetsEnabled && widgets.length > 0 ? (
        <>
          <SectionHeader
            title={t('quick.widgets')}
            actionLabel={t('action.seeAll')}
            onAction={() => router.push('/widgets')}
            style={styles.section}
          />
          <Reveal delay={250} offset={14}>
            <WidgetStrip />
          </Reveal>
        </>
      ) : null}

      <SectionHeader title={t('section.hadith')} style={styles.section} />
      <Reveal delay={270}>
        <HadithCard />
      </Reveal>

      {announcement ? (
        <Pressable
          onPress={() => router.push(`/event/${announcement.id}`)}
          accessibilityRole="button"
          accessibilityLabel={`${t('home.announcement')}: ${announcement.title}`}
          style={({ pressed }) => [
            styles.announcement,
            pressed ? { opacity: 0.85, transform: [{ scale: 0.995 }] } : null,
          ]}
        >
          <Card tone="goldSoft" style={styles.announcementCard}>
            <View style={styles.announcementRow}>
              <View
                style={[
                  styles.announcementIcon,
                  { backgroundColor: colors.surface },
                ]}
              >
                <Megaphone size={17} color={colors.gold} strokeWidth={1.9} />
              </View>
              <View style={styles.announcementText}>
                <AppText variant="label" color={colors.gold}>
                  {t('home.announcement')}
                </AppText>
                <AppText variant="smallMedium" numberOfLines={2}>
                  {announcement.title}
                </AppText>
              </View>
            </View>
          </Card>
        </Pressable>
      ) : null}

      <SectionHeader
        title={t('section.upcomingEvents')}
        actionLabel={t('action.seeAll')}
        onAction={() => router.push('/events')}
        style={styles.section}
      />

      {events.loading ? (
        <View style={styles.eventList}>
          <EventCardSkeleton />
          <EventCardSkeleton />
        </View>
      ) : homeEvents.length > 0 ? (
        <View style={styles.eventList}>
          {homeEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              compact
              onPress={() => router.push(`/event/${event.id}`)}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          icon={CalendarX}
          title={t('home.noEvents')}
          message={events.error ?? t('home.noEventsBody')}
          actionLabel={t('home.viewEvents')}
          onAction={() => router.push('/events')}
          compact
        />
      )}

      <View style={styles.footer}>
        <AppText variant="caption" color={colors.textMuted} style={styles.footerText}>
          {SITE.addressShort}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {friday?.jummah
            ? `${t('home.jummahKhutbah')} · ${formatTime12(
                friday.jummah.time,
                language,
              )}`
            : t('home.jummahEvery')}
        </AppText>
      </View>
      {settings.widgetsEnabled ? (
        <AppText variant="caption" color={colors.textMuted} style={styles.widgetHint}>
          {t('home.widgetsIntro')}
        </AppText>
      ) : null}
    </Screen>
  );
}

function PrayerListSkeleton() {
  const { colors } = useAppTheme();
  return (
    <Card padded={false} style={{ padding: spacing.base, gap: 18 }}>
      {[0, 1, 2, 3, 4].map((row) => (
        <View key={row} style={styles.skeletonRow}>
          <Skeleton width={34} height={34} radiusValue={radius.sm} />
          <View style={styles.skeletonText}>
            <Skeleton width={row % 2 === 0 ? 84 : 64} height={13} />
            <Skeleton width={44} height={9} />
          </View>
          <View style={{ gap: 6 }}>
            <Skeleton width={56} height={12} />
            <Skeleton width={40} height={9} />
          </View>
        </View>
      ))}
      <View style={{ height: 1, backgroundColor: colors.border }} />
    </Card>
  );
}

function EventCardSkeleton() {
  return (
    <Card padded={false}>
      <Skeleton width="100%" height={148} radiusValue={0} />
      <View style={{ padding: spacing.base, gap: 10 }}>
        <Skeleton width="70%" height={16} />
        <Skeleton width="90%" height={11} />
        <Skeleton width="45%" height={10} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: { width: 44, height: 44 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordmark: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  greeting: { marginTop: spacing.xl, marginBottom: spacing.lg },
  date: { marginTop: spacing.xs },
  subDate: { marginTop: 3 },
  section: { marginTop: spacing.xl },
  staleNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  eventList: { gap: spacing.base },
  announcement: { marginTop: spacing.xl },
  announcementCard: { padding: spacing.base },
  announcementRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  announcementIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  announcementText: { flex: 1, gap: 2 },
  footer: { marginTop: spacing['2xl'], alignItems: 'center', gap: 3 },
  footerText: { textAlign: 'center' },
  widgetHint: { marginTop: spacing.sm, textAlign: 'center' },
  skeletonRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  skeletonText: { flex: 1, gap: 6 },
});

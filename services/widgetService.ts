import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { Appearance, Platform } from 'react-native';
import {
  PRAYER_CONFIG,
  SETTINGS_STORAGE_KEY,
} from '@/constants/config';
import { formatString, translate } from '@/constants/i18n';
import { getEvents } from '@/services/eventService';
import { getDailyHadith } from '@/services/hadithService';
import { getTimetable } from '@/services/prayerService';
import type {
  AppLanguage,
  DayTimetable,
  PrayerEntry,
  ThemeMode,
} from '@/types';
import { timeLabelFor } from '@/utils/events';
import {
  cardinalDirection,
  distanceToKaaba,
  qiblaBearing,
} from '@/utils/qibla';
import {
  addDaysToKey,
  formatDateLong,
  formatTime12,
  sydneyDateKey,
  zonedDate,
} from '@/utils/time';

/** One sync per minute is enough: the timetable changes once a prayer. */
const MIN_GAP_MS = 55_000;
let lastRun = 0;

let widgetRuntime: boolean | null = null;

/**
 * True only where the widget runtime exists. Expo Go has no `ExpoWidgets`
 * module, so loading the widget files there throws; skip them instead.
 * The answer is cached: the probe logs a warning each time it fails.
 */
export function widgetsAvailable(): boolean {
  if (widgetRuntime !== null) return widgetRuntime;
  if (Platform.OS === 'web') {
    widgetRuntime = false;
    return widgetRuntime;
  }
  try {
    widgetRuntime = requireOptionalNativeModule('ExpoWidgets') != null;
  } catch {
    widgetRuntime = false;
  }
  return widgetRuntime;
}

const isLanguage = (value: unknown): value is AppLanguage =>
  value === 'en' || value === 'ar' || value === 'ur' || value === 'bn' || value === 'zh';

async function readSettings(): Promise<{
  language: AppLanguage;
  silent: boolean;
  theme: ThemeMode;
}> {
  const fallback = {
    language: 'en' as AppLanguage,
    silent: false,
    theme: 'system' as ThemeMode,
  };
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as {
      language?: unknown;
      silentInMosque?: unknown;
      themeMode?: unknown;
    };
    return {
      language: isLanguage(parsed.language) ? parsed.language : 'en',
      silent: parsed.silentInMosque === true,
      theme:
        parsed.themeMode === 'light' || parsed.themeMode === 'dark'
          ? parsed.themeMode
          : 'system',
    };
  } catch {
    return fallback;
  }
}

/**
 * Whether the cards wear the night palette. Widgets outlive the app, so when
 * the app follows the system the phone's own setting decides.
 */
function wantDark(theme: ThemeMode): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return Appearance.getColorScheme() === 'dark';
}

const pad = (value: number) => String(Math.max(0, value)).padStart(2, '0');

/** A span as clock parts: "02:14:09", or "14:09" under an hour. */
function clockParts(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return `${pad(minutes)}:${pad(seconds)}`;
}

const minutesOf = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * How far the day has travelled toward `time`, 0 to 1: measured from the
 * first prayer to the last, so the rail under the countdown reads as the day
 * filling up.
 */
function dayProgress(day: DayTimetable | null | undefined, time: string): number {
  if (!day) return 0;
  const prayers = day.prayers.filter((entry) => !entry.isSunrise);
  if (prayers.length < 2) return 0;
  const start = minutesOf(prayers[0].time);
  const end = minutesOf(prayers[prayers.length - 1].time);
  if (end <= start) return 0;
  return Math.max(0, Math.min(1, (minutesOf(time) - start) / (end - start)));
}

/** "7:30 PM", or "After Isha", for the second line of an event row. */
function eventDetail(event: {
  dates: {
    startKey: string;
    timeStart: string | null;
    timeEnd: string | null;
    afterPrayer: string | null;
    pattern: string | null;
  }[];
  nextDateKey: string;
  timeLabel: string | null;
}): string {
  const occurrence = event.dates.find(
    (entry) => entry.startKey === event.nextDateKey,
  );
  if (!occurrence) return event.timeLabel ?? '';
  return timeLabelFor(occurrence) ?? '';
}

/**
 * Pushes the current timetable, events, hadith and settings into the six
 * home-screen widgets. Native only; it never throws and never blocks the UI.
 */
export async function syncHomeWidgets(force = false): Promise<void> {
  if (!widgetsAvailable()) return;
  if (!force && Date.now() - lastRun < MIN_GAP_MS) return;
  lastRun = Date.now();

  try {
    const { language, silent, theme } = await readSettings();
    const dark = wantDark(theme);
    const t = (key: string) => translate(language, key);

    // Loaded here, not at module scope, so the web bundle never touches the
    // native widget runtime.
    const widgets =
      Platform.OS === 'ios'
        ? {
            next: require('@/widgets/NextPrayerWidget.ios').default,
            times: require('@/widgets/PrayerTimesWidget.ios').default,
            hadith: require('@/widgets/HadithWidget.ios').default,
            events: require('@/widgets/EventsWidget.ios').default,
            qibla: require('@/widgets/QiblaWidget.ios').default,
            silent: require('@/widgets/SilentMosqueWidget.ios').default,
          }
        : {
            next: require('@/widgets/NextPrayerWidget.android').default,
            times: require('@/widgets/PrayerTimesWidget.android').default,
            hadith: require('@/widgets/HadithWidget.android').default,
            events: require('@/widgets/EventsWidget.android').default,
            qibla: require('@/widgets/QiblaWidget.android').default,
            silent: require('@/widgets/SilentMosqueWidget.android').default,
          };

    const todayKey = sydneyDateKey();
    const tomorrowKey = addDaysToKey(todayKey, 1);

    const [days, eventsResult, hadith] = await Promise.all([
      getTimetable([todayKey, tomorrowKey]).catch(() => []),
      getEvents()
        .then((result) => result.events)
        .catch(() => []),
      getDailyHadith(todayKey).catch(() => null),
    ]);

    const today = days.find((day) => day.dateKey === todayKey) ?? null;
    const tomorrow = days.find((day) => day.dateKey === tomorrowKey) ?? null;

    const nameFor = (entry: PrayerEntry) =>
      entry.isJummah ? t('prayer.jummah') : t(`prayer.names.${entry.key}`);

    const current = today?.prayers.find(
      (entry) => !entry.isSunrise && entry.time >= sydneyClock(),
    );
    const next = current ?? tomorrow?.prayers.find((entry) => !entry.isSunrise);
    const nextName = next ? nameFor(next) : '';

    if (next) {
      const targetDay = current ? todayKey : tomorrowKey;
      const target = zonedDate(targetDay, next.time);
      widgets.next.updateSnapshot({
        dark,
        label: t('widget.nextPrayer'),
        name: nextName,
        arabic: next.arabic,
        time: formatTime12(next.time, language),
        day: t(current ? 'common.today' : 'common.tomorrow'),
        countdown: clockParts(target.getTime() - Date.now()),
        iqamah: next.iqamah ? formatTime12(next.iqamah, language) : '—',
        iqamahLabel: t('prayer.iqamah'),
        hint: t('home.fullTimetable'),
        progress: dayProgress(current ? today : tomorrow, next.time),
      });
    }

    if (today) {
      widgets.times.updateSnapshot({
        dark,
        label: t('widget.prayerTimes'),
        dateLabel: formatDateLong(todayKey, language),
        rows: today.prayers.map((entry) => ({
          name: nameFor(entry),
          athan: formatTime12(entry.time, language),
          iqamah: entry.iqamah ? formatTime12(entry.iqamah, language) : '—',
        })),
        highlight: nextName,
        athanLabel: t('prayer.athan'),
        iqamahLabel: t('prayer.iqamah'),
        footer: t('widget.athanIqamah'),
      });
    }

    widgets.hadith.updateSnapshot({
      dark,
      label: t('widget.hadith'),
      text: hadith ? hadith.text : t('widget.noHadith'),
      source: hadith
        ? [hadith.book, hadith.reference].filter(Boolean).join(' · ')
        : 'Masjid As-Sunnah',
      arabic: hadith?.arabic ?? '',
      hint: t('hadith.readFull'),
    });

    const upcoming = eventsResult
      .filter((event) => event.category !== 'announcement')
      .slice(0, 2)
      .map((event) => ({
        title: event.title,
        date: formatDateLong(event.nextDateKey, language),
        detail: eventDetail(event),
      }));

    widgets.events.updateSnapshot({
      dark,
      label: t('widget.events'),
      items: upcoming.length
        ? upcoming
        : [{ title: t('widget.noEvents'), date: '', detail: '' }],
      footer: t('widget.openForDetails'),
    });

    const bearing = Math.round(
      qiblaBearing(PRAYER_CONFIG.location.latitude, PRAYER_CONFIG.location.longitude),
    );
    widgets.qibla.updateSnapshot({
      dark,
      label: t('widget.qibla'),
      degrees: `${bearing}°`,
      bearing,
      direction: cardinalDirection(bearing),
      distance: formatString(t('widget.distanceToMakkah'), {
        km: distanceToKaaba(
          PRAYER_CONFIG.location.latitude,
          PRAYER_CONFIG.location.longitude,
        ).toLocaleString('en'),
      }),
      hint: t('widget.openCompass'),
    });

    widgets.silent.updateSnapshot({
      dark,
      label: t('widget.silent'),
      state: silent ? t('widget.silentOn') : t('widget.silentOff'),
      scope: silent ? t('widget.silentPillOn') : t('widget.silentPillOff'),
      hint: t('widget.silentHint'),
      active: silent,
    });
  } catch {
    // A widget must never break the app. The last snapshot stays on screen.
  }
}

/** Sydney wall clock as "HH:mm", for the next-prayer pick. */
function sydneyClock(): string {
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Sydney',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  return parts === '24:00' ? '00:00' : parts;
}

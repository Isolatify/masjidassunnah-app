import AsyncStorage from '@react-native-async-storage/async-storage';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';
import {
  PRAYER_CONFIG,
  SETTINGS_STORAGE_KEY,
} from '@/constants/config';
import { translate } from '@/constants/i18n';
import { getEvents } from '@/services/eventService';
import { getDailyHadith } from '@/services/hadithService';
import { getTimetable } from '@/services/prayerService';
import type { AppLanguage } from '@/types';
import { cardinalDirection, qiblaBearing } from '@/utils/qibla';
import {
  addDaysToKey,
  formatDateLong,
  formatTime12,
  sydneyDateKey,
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

async function readSettings(): Promise<{ language: AppLanguage; silent: boolean }> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { language: 'en', silent: false };
    const parsed = JSON.parse(raw) as {
      language?: unknown;
      silentInMosque?: unknown;
    };
    return {
      language: isLanguage(parsed.language) ? parsed.language : 'en',
      silent: parsed.silentInMosque === true,
    };
  } catch {
    return { language: 'en', silent: false };
  }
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
    const { language, silent } = await readSettings();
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

    const nameFor = (key: string, fallback: string) => {
      const translated = t(`prayer.names.${key}`);
      return translated === `prayer.names.${key}` ? fallback : translated;
    };

    const current = today?.prayers.find(
      (entry) => !entry.isSunrise && entry.time >= sydneyClock(),
    );
    const next = current ?? tomorrow?.prayers.find((entry) => !entry.isSunrise);

    if (next) {
      widgets.next.updateSnapshot({
        label: t('widget.nextPrayer'),
        name: next.isJummah
          ? nameFor('jummah', next.name)
          : nameFor(next.key, next.name),
        arabic: next.arabic,
        time: formatTime12(next.time, language),
        dateLabel: t(
          current ? 'widget.todayAtMasjid' : 'widget.tomorrowAtMasjid',
        ),
        hint: t('widget.openForTimetable'),
      });
    }

    if (today) {
      widgets.times.updateSnapshot({
        label: t('widget.prayerTimes'),
        dateLabel: formatDateLong(todayKey, language),
        rows: today.prayers.map((entry) => ({
          name: entry.isJummah
            ? nameFor('jummah', entry.name)
            : nameFor(entry.key, entry.name),
          athan: formatTime12(entry.time, language),
          iqamah: entry.iqamah ? formatTime12(entry.iqamah, language) : '—',
        })),
        footer: t('widget.athanIqamah'),
      });
    }

    widgets.hadith.updateSnapshot({
      label: t('widget.hadith'),
      text: hadith ? hadith.text : t('widget.noHadith'),
      source: hadith
        ? [hadith.book, hadith.reference].filter(Boolean).join(' · ')
        : 'Masjid As-Sunnah',
    });

    const upcoming = eventsResult
      .filter((event) => event.category !== 'announcement')
      .slice(0, 2)
      .map((event) => ({
        title: event.title,
        date: formatDateLong(event.nextDateKey, language),
      }));

    widgets.events.updateSnapshot({
      label: t('widget.events'),
      items: upcoming.length
        ? upcoming
        : [{ title: t('widget.noEvents'), date: '' }],
      footer: t('widget.openForDetails'),
    });

    const bearing = Math.round(
      qiblaBearing(PRAYER_CONFIG.location.latitude, PRAYER_CONFIG.location.longitude),
    );
    widgets.qibla.updateSnapshot({
      label: t('widget.qibla'),
      degrees: `${bearing}°`,
      direction: cardinalDirection(bearing),
      hint: t('widget.fromMasjid'),
    });

    widgets.silent.updateSnapshot({
      label: t('widget.silent'),
      state: silent ? t('widget.silentOn') : t('widget.silentOff'),
      hint: t('widget.silentHint'),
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

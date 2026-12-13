import AsyncStorage from '@react-native-async-storage/async-storage';
import bundledFallback from '@/assets/data/prayer-fallback.json';
import { PRAYER_CACHE_KEY, PRAYER_MCP } from '@/constants/config';
import type { DayTimetable, PrayerEntry } from '@/types';
import { extractMcpDays } from '@/utils/mcp';
import { sydneyDateKey, weekdayIndex } from '@/utils/time';

/**
 * The masjid publishes athan and iqamah times through Masjidbox. We read the
 * public Masjidbox tool, merge it with a bundled snapshot and the last saved
 * timetable, and never calculate or invent a time.
 */
const REFRESH_MS = 60_000;
const TIMEOUT_MS = 14_000;

type RawPrayer = { athan?: string | null; iqamah?: string | null };
type RawDay = {
  date: string;
  hijri?: { year: number; month: number; day: number } | null;
  sunrise?: string | null;
  prayers?: Record<string, RawPrayer> | null;
  jumuah?: string[] | null;
  jumuahServices?: { athan?: string | null; iqamah?: string | null }[] | null;
};

type Stored = { days: RawDay[]; fetchedAt: number };

const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhul Qa'dah",
  'Dhul Hijjah',
];

let byDate: Map<string, RawDay> | null = null;
let fetchedAt = 0;
let basePromise: Promise<void> | null = null;
let refreshPromise: Promise<void> | null = null;
let offline = false;

export class PrayerDataError extends Error {
  constructor(
    message = 'The masjid timetable is unavailable. Check your connection and try again.',
  ) {
    super(message);
    this.name = 'PrayerDataError';
  }
}

function normalizeTime(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /^(\d{1,2}):(\d{2})/.exec(String(value));
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function hijriLabel(day: RawDay): string | null {
  const hijri = day.hijri;
  if (!hijri?.year || !hijri.month || !hijri.day) return null;
  const month = HIJRI_MONTHS[hijri.month - 1] ?? 'Hijri';
  return `${hijri.day} ${month} ${hijri.year} AH`;
}

function buildDay(raw: RawDay): DayTimetable {
  const prayers = raw.prayers ?? {};
  const row = (
    key: PrayerEntry['key'],
    name: string,
    arabic: string,
    value: RawPrayer | undefined,
    extra: Partial<PrayerEntry> = {},
  ): PrayerEntry | null => {
    const time = normalizeTime(value?.athan);
    if (!time) return null;
    return {
      key,
      name,
      arabic,
      time,
      iqamah: normalizeTime(value?.iqamah) ?? undefined,
      ...extra,
    };
  };

  const fajr = row('fajr', 'Fajr', 'الفجر', prayers.fajr);
  const dhuhr = row('dhuhr', 'Dhuhr', 'الظهر', prayers.dhuhr);
  const asr = row('asr', 'Asr', 'العصر', prayers.asr);
  const maghrib = row('maghrib', 'Maghrib', 'المغرب', prayers.maghrib);
  const isha = row('isha', 'Isha', 'العشاء', prayers.isha);

  const isFriday = weekdayIndex(raw.date) === 5;
  const service = isFriday ? raw.jumuahServices?.[0] : undefined;
  const jummahAthan =
    normalizeTime(service?.athan) ??
    normalizeTime(isFriday ? raw.jumuah?.[0] : null);
  const jummahIqamah =
    normalizeTime(service?.iqamah) ?? jummahAthan ?? undefined;

  const rows: PrayerEntry[] = [
    fajr,
    {
      key: 'sunrise',
      name: 'Sunrise',
      arabic: 'الشروق',
      time: normalizeTime(raw.sunrise) ?? '--:--',
      isSunrise: true,
    },
    isFriday && jummahAthan && dhuhr
      ? {
          key: 'dhuhr',
          name: 'Jummah',
          arabic: 'الجمعة',
          time: jummahAthan,
          iqamah: jummahIqamah,
          isJummah: true,
        }
      : dhuhr,
    asr,
    maghrib,
    isha,
  ].filter((entry): entry is PrayerEntry => entry !== null);

  return {
    dateKey: raw.date,
    hijri: hijriLabel(raw),
    prayers: rows,
    jummah:
      isFriday && jummahAthan
        ? { label: 'Jummah', time: jummahAthan, iqamah: jummahIqamah }
        : null,
    fromCache: offline,
  };
}

async function ensureBase(): Promise<void> {
  if (byDate) return;
  if (!basePromise) {
    basePromise = (async () => {
      const map = new Map<string, RawDay>();
      for (const day of (bundledFallback as { days: RawDay[] }).days ?? []) {
        if (day?.date) map.set(day.date, day);
      }
      try {
        const raw = await AsyncStorage.getItem(PRAYER_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Stored;
          if (Array.isArray(parsed.days)) {
            for (const day of parsed.days) {
              if (day?.date) map.set(day.date, day);
            }
            fetchedAt = Number(parsed.fetchedAt) || 0;
          }
        }
      } catch {
        // The bundled snapshot still lets the app open offline.
      }
      byDate = map;
    })().finally(() => {
      basePromise = null;
    });
  }
  await basePromise;
}

async function callMasjidbox(
  period: 'week' | 'month' | 'next_month',
): Promise<RawDay[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(PRAYER_MCP.url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'get_prayer_times',
          arguments: {
            masjidId: PRAYER_MCP.masjidId,
            period,
          },
        },
      }),
    });
    if (!response.ok) {
      throw new PrayerDataError(
        response.status === 429
          ? 'The timetable service is busy. Showing saved times.'
          : 'The masjid timetable could not be reached.',
      );
    }
    const payload = (await response.json()) as unknown;
    const days = extractMcpDays(payload);
    if (!days || days.length === 0) throw new PrayerDataError();
    return days as RawDay[];
  } finally {
    clearTimeout(timeout);
  }
}

async function refresh(): Promise<void> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    await ensureBase();
    const currentMonth = sydneyDateKey().slice(0, 7);
    const hasCurrent = [...(byDate?.keys() ?? [])].some((key) =>
      key.startsWith(currentMonth),
    );
    const periods: ('week' | 'month' | 'next_month')[] = hasCurrent
      ? ['week']
      : ['month', 'next_month'];

    const results = await Promise.allSettled(
      periods.map((period) => callMasjidbox(period)),
    );
    const fresh = results.flatMap((result) =>
      result.status === 'fulfilled' ? result.value : [],
    );

    if (fresh.length === 0) {
      offline = true;
      throw new PrayerDataError();
    }

    for (const day of fresh) {
      if (day?.date) byDate?.set(day.date, day);
    }
    fetchedAt = Date.now();
    offline = false;

    const stored: Stored = {
      days: [...(byDate?.values() ?? [])],
      fetchedAt,
    };
    await AsyncStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify(stored)).catch(
      () => undefined,
    );
  })().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

/**
 * Returns the published timetable for the requested days. Missing days are
 * skipped so a single unavailable week never hides the rest of the timetable.
 */
export async function getTimetable(
  dateKeys: string[],
  options: { force?: boolean } = {},
): Promise<DayTimetable[]> {
  await ensureBase();

  if (options.force || Date.now() - fetchedAt > REFRESH_MS) {
    try {
      await refresh();
    } catch {
      offline = true;
    }
  }

  const days = dateKeys
    .map((key) => byDate?.get(key))
    .filter((day): day is RawDay => Boolean(day))
    .map(buildDay);

  if (days.length === 0) {
    throw new PrayerDataError(
      'No published timetable for this date. Connect to the internet to load it.',
    );
  }
  return days;
}

/** The first and last day in the saved Masjidbox timetable. */
export function getAvailableRange(): { from: string; to: string } | null {
  const keys = [...(byDate?.keys() ?? [])].sort();
  if (keys.length === 0) return null;
  return { from: keys[0], to: keys[keys.length - 1] };
}

/** The published Jumu'ah services for the coming Friday. */
export async function getJumuahDay(): Promise<DayTimetable | null> {
  await ensureBase();
  const keys = [...(byDate?.keys() ?? [])].sort();
  const friday = keys.find((key) => weekdayIndex(key) === 5);
  if (!friday) return null;
  const raw = byDate?.get(friday);
  return raw ? buildDay(raw) : null;
}

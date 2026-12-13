import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  EVENTS_CACHE_KEY,
  EVENTS_CACHE_TTL,
  EVENTS_FEED_URL,
} from '@/constants/config';
import type {
  EventOccurrence,
  EventsResult,
  EventCategory,
  MasjidEvent,
} from '@/types';
import {
  audienceMeta,
  categoryLabel,
  deriveCategory,
  eventDateLabel,
  htmlToPlainText,
  occurrenceDays,
  timeLabelFor,
  truncate,
} from '@/utils/events';
import {
  formatMonthDay,
  formatTime12,
  formatWeekdayLong,
  formatWeekdayShort,
  sydneyDateKey,
} from '@/utils/time';
import { fetchJson } from './http';

type FeedDate = {
  date_start?: string | null;
  date_end?: string | null;
  time_start?: string | null;
  time_end?: string | null;
  after_prayer?: string | null;
  recurring_pattern?: string | null;
  weekdays?: string[] | null;
  display?: string | null;
  date_type?: string | null;
};

type FeedEvent = {
  id?: string;
  slug?: string;
  title?: string;
  description?: string | null;
  content_html?: string | null;
  cover_image?: string | null;
  full_image?: string | null;
  image_url?: string | null;
  date_start?: string | null;
  date_end?: string | null;
  date_type?: string | null;
  recurring_pattern?: string | null;
  dates_json?: FeedDate[] | null;
  audience?: string[] | null;
  tags?: string[] | null;
  location?: string | null;
  register_url?: string | null;
  cost?: string | null;
  persons?: { name?: string; role?: string }[] | null;
};

const memory = new Map<string, EventsResult>();

/**
 * The feed is served by the admin site. That host does not answer browser
 * preflights, so on web the same path is read from the site that hosts this
 * build (a proxy on that origin). Native apps call the feed directly.
 */
async function fetchFeed(): Promise<unknown> {
  try {
    return await fetchJson(EVENTS_FEED_URL);
  } catch (error) {
    const origin =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? window.location?.origin
        : null;
    const proxy = origin && origin.startsWith('http') ? `${origin}/api/events/public` : null;
    if (!proxy || EVENTS_FEED_URL.startsWith(proxy) || EVENTS_FEED_URL.startsWith(origin!)) {
      throw error;
    }
    return await fetchJson(proxy);
  }
}

function toOccurrence(date: FeedDate): EventOccurrence | null {
  if (!date?.date_start) return null;
  const pattern =
    date.recurring_pattern ??
    (date.date_type === 'recurring'
      ? date.weekdays?.length
        ? 'custom'
        : 'weekly'
      : null);
  return {
    startKey: date.date_start,
    endKey: date.date_end ?? null,
    timeStart: date.time_start ?? null,
    timeEnd: date.time_end ?? null,
    afterPrayer: date.after_prayer ?? null,
    pattern,
    weekdays: date.weekdays ?? null,
    display: date.display ?? null,
  };
}

function recurringLabelFor(occurrence: EventOccurrence): string | null {
  switch (occurrence.pattern) {
    case 'daily':
      return 'Daily';
    case 'weekly':
      return `Every ${formatWeekdayLong(occurrence.startKey)}`;
    case 'monthly':
      return 'Monthly';
    case 'yearly':
      return 'Yearly';
    case 'custom':
      return occurrence.weekdays?.length
        ? `Every ${occurrence.weekdays.join(', ')}`
        : 'Weekly';
    default:
      return null;
  }
}

function formatTimePhrase(value: string | null): string | null {
  if (!value) return null;
  if (/^\d{1,2}:\d{2}/.test(value)) return formatTime12(value.slice(0, 5));
  return value;
}

function normalizeEvent(raw: FeedEvent, todayKey: string): MasjidEvent | null {
  if (!raw?.title) return null;
  const rawDates =
    raw.dates_json && raw.dates_json.length > 0
      ? raw.dates_json
      : [raw as FeedDate];
  const dates = rawDates
    .map(toOccurrence)
    .filter((value): value is EventOccurrence => value !== null);
  if (dates.length === 0) return null;

  let nextDateKey: string | null = null;
  let nextOccurrence: EventOccurrence | null = null;

  for (const occurrence of dates) {
    const days = occurrenceDays(occurrence, todayKey).filter(
      (day) => day >= todayKey,
    );
    if (days.length === 0) continue;
    const earliest = days.sort()[0];
    if (!nextDateKey || earliest < nextDateKey) {
      nextDateKey = earliest;
      nextOccurrence = occurrence;
    }
  }

  if (!nextDateKey || !nextOccurrence) return null;

  const audience = Array.isArray(raw.audience) ? raw.audience : [];
  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const category: EventCategory = deriveCategory(tags, audience);
  const audienceInfo = audienceMeta(audience);
  const recurring = recurringLabelFor(nextOccurrence);
  const isRecurring = Boolean(nextOccurrence.pattern);

  const longDescription = htmlToPlainText(
    raw.content_html || raw.description || '',
  );
  const summary =
    (raw.description && raw.description.trim()) ||
    truncate(longDescription, 140);

  const rawTimeLabel = timeLabelFor({
    timeStart: nextOccurrence.timeStart,
    timeEnd: nextOccurrence.timeEnd,
    afterPrayer: nextOccurrence.afterPrayer,
    pattern: nextOccurrence.pattern,
  });
  const start = formatTimePhrase(nextOccurrence.timeStart);
  const end = formatTimePhrase(nextOccurrence.timeEnd);
  const timeLabel = start
    ? end
      ? `${start} – ${end}`
      : start
    : rawTimeLabel;

  const dayLabel = `${formatWeekdayShort(nextDateKey)} ${formatMonthDay(nextDateKey)}`;
  const displayDate = isRecurring
    ? `${dayLabel} · ${recurring ?? 'Recurring'}`
    : nextOccurrence.endKey && nextOccurrence.endKey !== nextOccurrence.startKey
      ? eventDateLabel(nextOccurrence, nextDateKey)
      : dayLabel;

  return {
    id: raw.id ?? raw.slug ?? `${raw.title}-${nextDateKey}`,
    slug: raw.slug ?? raw.id ?? '',
    title: raw.title.trim(),
    summary,
    description: longDescription,
    coverImage: raw.cover_image || raw.full_image || raw.image_url || null,
    category,
    categoryLabel: categoryLabel(category),
    audience,
    audienceGroup: audienceInfo.group,
    audienceLabel: audienceInfo.label,
    audienceColor: audienceInfo.color,
    audienceSoft: audienceInfo.soft,
    location: raw.location?.trim() || null,
    registerUrl: raw.register_url?.trim() || null,
    cost: raw.cost?.trim() || null,
    persons: (raw.persons ?? [])
      .filter((person) => Boolean(person?.name))
      .map((person) => ({
        name: String(person.name),
        role: person.role ? String(person.role) : '',
      })),
    dates,
    nextDateKey,
    isRecurring,
    recurringLabel: recurring,
    displayDate,
    timeLabel,
  };
}

type CachedEvents = { events: MasjidEvent[]; fetchedAt: number };

async function readCache(): Promise<CachedEvents | null> {
  try {
    const raw = await AsyncStorage.getItem(EVENTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEvents;
    if (!Array.isArray(parsed?.events)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Reads the masjid's published events feed. There is no fallback content by
 * design: when the feed is empty or unreachable, the UI says so instead of
 * showing events the masjid has not published.
 */
export async function getEvents(
  options: { force?: boolean } = {},
): Promise<EventsResult> {
  const cachedMemory = memory.get('events');
  if (
    cachedMemory &&
    !options.force &&
    Date.now() - cachedMemory.fetchedAt < EVENTS_CACHE_TTL
  ) {
    return cachedMemory;
  }

  const todayKey = sydneyDateKey();
  const disk = await readCache();

  try {
    const payload = (await fetchFeed()) as {
      success?: boolean;
      events?: FeedEvent[];
    };
    const rows = Array.isArray(payload?.events) ? payload.events : [];
    const events = rows
      .map((row) => normalizeEvent(row, todayKey))
      .filter((event): event is MasjidEvent => event !== null)
      .sort((a, b) => {
        if (a.nextDateKey !== b.nextDateKey) {
          return a.nextDateKey.localeCompare(b.nextDateKey);
        }
        return a.title.localeCompare(b.title);
      });

    const result: EventsResult = {
      events,
      fetchedAt: Date.now(),
      stale: false,
    };
    memory.set('events', result);
    await AsyncStorage.setItem(
      EVENTS_CACHE_KEY,
      JSON.stringify({ events, fetchedAt: result.fetchedAt }),
    ).catch(() => undefined);
    return result;
  } catch {
    if (disk) {
      const events = disk.events.filter(
        (event) => event.nextDateKey >= todayKey,
      );
      const result: EventsResult = {
        events,
        fetchedAt: disk.fetchedAt,
        stale: true,
      };
      memory.set('events', result);
      return result;
    }
    throw new Error(
      'Cannot reach the events feed. Check your connection and try again.',
    );
  }
}

export function getCachedEvents(): MasjidEvent[] {
  return memory.get('events')?.events ?? [];
}

export function findEvent(
  events: MasjidEvent[],
  identifier: string,
): MasjidEvent | undefined {
  return events.find(
    (event) => event.id === identifier || event.slug === identifier,
  );
}

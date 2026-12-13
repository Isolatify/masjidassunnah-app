import { translate } from '@/constants/i18n';
import type {
  AppLanguage,
  EventAudienceFilter,
  EventAudienceGroup,
  EventCategory,
  EventOccurrence,
  MasjidEvent,
} from '@/types';
import {
  addDaysToKey,
  formatDateRange,
  formatMonthDay,
  formatTime12,
  formatWeekdayLong,
  formatWeekdayShort,
  weekdayIndex,
} from './time';

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  community: 'Community',
  youth: 'Youth',
  brothers: 'Brothers',
  sisters: 'Sisters',
  children: 'Children',
  lecture: 'Lecture',
  class: 'Class',
  program: 'Programme',
  jummah: 'Jummah',
  announcement: 'Announcement',
};

const TAG_CATEGORY: { category: EventCategory; keywords: string[] }[] = [
  { category: 'jummah', keywords: ['jummah', "jumu'ah", 'jumuah', 'khutbah'] },
  { category: 'announcement', keywords: ['announcement', 'notice', 'update'] },
  { category: 'lecture', keywords: ['lecture', 'talk', 'halaqah', 'seminar'] },
  { category: 'class', keywords: ['class', 'course', 'tajweed', 'quran', 'qur’an'] },
  { category: 'program', keywords: ['program', 'programme', 'retreat', 'camp'] },
  { category: 'youth', keywords: ['youth', 'nextgen'] },
  { category: 'brothers', keywords: ['brothers'] },
  { category: 'sisters', keywords: ['sisters'] },
  { category: 'children', keywords: ['children', 'kids'] },
];

/**
 * The feed describes audiences and tags rather than a category column. We
 * use those real values; anything without a specific audience is community.
 */
export function deriveCategory(tags: string[], audience: string[]): EventCategory {
  const tagHaystack = tags.join(' ').toLowerCase();
  if (tagHaystack) {
    for (const entry of TAG_CATEGORY) {
      if (entry.keywords.some((keyword) => tagHaystack.includes(keyword))) {
        return entry.category;
      }
    }
  }
  const specificAudience = audience.filter((a) => a !== 'All');
  if (specificAudience.length === 1) {
    const only = specificAudience[0].toLowerCase();
    if (only === 'brothers') return 'brothers';
    if (only === 'sisters') return 'sisters';
    if (only === 'youth') return 'youth';
    if (only === 'children') return 'children';
  }
  return 'community';
}

export function categoryLabel(category: EventCategory): string {
  return EVENT_CATEGORY_LABELS[category];
}

export const AUDIENCE_FILTERS: { id: EventAudienceFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'brothers', label: 'Brothers' },
  { id: 'sisters', label: 'Sisters' },
  { id: 'youth-children', label: 'Youth & Children' },
];

export const AUDIENCE_COLORS: Record<
  EventAudienceGroup,
  { color: string; soft: string }
> = {
  brothers: { color: '#026839', soft: '#E7F1EB' },
  sisters: { color: '#D62D7C', soft: '#FCE8F2' },
  youth: { color: '#2563EB', soft: '#E8EEFD' },
  children: { color: '#7C3AED', soft: '#F0EAFD' },
  mixed: { color: '#026839', soft: '#E7F1EB' },
};

type AudienceMeta = {
  group: EventAudienceGroup;
  label: string;
  color: string;
  soft: string;
};

/**
 * Mirrors the masjid website: Bros = green, Sisters = pink, Youth = blue,
 * Children = purple. Youth and Children share one public filter, while their
 * badges keep their own colour.
 */
export function audienceMeta(audience: string[]): AudienceMeta {
  const words = audience.map((item) => item.toLowerCase());
  const hasBrothers = words.some(
    (item) => item.includes('brother') || item === 'men' || item === 'male',
  );
  const hasSisters = words.some(
    (item) => item.includes('sister') || item === 'women' || item === 'female',
  );
  const hasYouth = words.some(
    (item) => item.includes('youth') || item.includes('teen'),
  );
  const hasChildren = words.some(
    (item) => item.includes('child') || item.includes('kid'),
  );

  if (hasYouth || hasChildren) {
    if (hasYouth && hasChildren) {
      return {
        group: 'youth',
        label: 'Youth & Children',
        ...AUDIENCE_COLORS.youth,
      };
    }
    if (hasYouth) {
      return { group: 'youth', label: 'Youth', ...AUDIENCE_COLORS.youth };
    }
    return {
      group: 'children',
      label: 'Children',
      ...AUDIENCE_COLORS.children,
    };
  }

  if (hasBrothers && hasSisters) {
    return {
      group: 'mixed',
      label: 'Brothers & Sisters',
      ...AUDIENCE_COLORS.mixed,
    };
  }
  if (hasSisters) {
    return { group: 'sisters', label: 'Sisters', ...AUDIENCE_COLORS.sisters };
  }
  if (hasBrothers) {
    return {
      group: 'brothers',
      label: 'Brothers',
      ...AUDIENCE_COLORS.brothers,
    };
  }
  return { group: 'mixed', label: 'Everyone', ...AUDIENCE_COLORS.mixed };
}

export function matchesAudienceFilter(
  event: MasjidEvent,
  filter: EventAudienceFilter,
): boolean {
  if (filter === 'all') return true;
  const words = event.audience.map((item) => item.toLowerCase());
  if (filter === 'brothers') {
    return words.some(
      (item) => item.includes('brother') || item === 'men' || item === 'male',
    );
  }
  if (filter === 'sisters') {
    return words.some(
      (item) => item.includes('sister') || item === 'women' || item === 'female',
    );
  }
  return words.some(
    (item) =>
      item.includes('youth') ||
      item.includes('teen') ||
      item.includes('child') ||
      item.includes('kid'),
  );
}

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&lt;': '<',
  '&gt;': '>',
  '&mdash;': '—',
  '&ndash;': '–',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&hellip;': '…',
};

/** Feed descriptions are rich text; the app shows clean readable paragraphs. */
export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return '';
  let text = html
    .replace(/<\s*br\s*\/?\s*>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '');
  text = text.replace(/&[a-z#0-9]+;/gi, (entity) => ENTITIES[entity] ?? entity);
  return text
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

const WEEKDAY_TO_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function eachDay(startKey: string, endKey: string, limit = 120): string[] {
  const days: string[] = [];
  let cursor = startKey;
  let guard = 0;
  while (cursor <= endKey && guard < limit) {
    days.push(cursor);
    cursor = addDaysToKey(cursor, 1);
    guard += 1;
  }
  return days;
}

function recurringDays(
  occurrence: EventOccurrence,
  todayKey: string,
  horizonDays = 370,
): string[] {
  const pattern = occurrence.pattern;
  if (!pattern) return [];
  const startKey = occurrence.startKey;
  const endKey = addDaysToKey(todayKey, horizonDays);
  const out: string[] = [];
  let cursor = startKey;
  let guard = 0;

  if (pattern === 'daily') {
    while (cursor <= endKey && guard < horizonDays) {
      out.push(cursor);
      cursor = addDaysToKey(cursor, 1);
      guard += 1;
    }
    return out;
  }

  if (pattern === 'weekly') {
    while (cursor <= endKey && guard < 200) {
      out.push(cursor);
      cursor = addDaysToKey(cursor, 7);
      guard += 1;
    }
    return out;
  }

  if (pattern === 'monthly') {
    while (cursor <= endKey && guard < 60) {
      out.push(cursor);
      const parts = cursor.split('-').map(Number);
      const nextMonth = new Date(Date.UTC(parts[0], parts[1], Math.min(parts[2], 28)));
      cursor = nextMonth.toISOString().slice(0, 10);
      guard += 1;
    }
    return out;
  }

  if (pattern === 'yearly') {
    while (cursor <= endKey && guard < 10) {
      out.push(cursor);
      cursor = addDaysToKey(cursor, 365);
      guard += 1;
    }
    return out;
  }

  if (pattern === 'custom' && occurrence.weekdays?.length) {
    const wanted = new Set(
      occurrence.weekdays
        .map((day) => WEEKDAY_TO_INDEX[day])
        .filter((index) => index !== undefined),
    );
    cursor = todayKey < startKey ? startKey : todayKey;
    guard = 0;
    while (cursor <= endKey && guard < horizonDays) {
      if (wanted.has(weekdayIndex(cursor))) out.push(cursor);
      cursor = addDaysToKey(cursor, 1);
      guard += 1;
    }
  }

  return out;
}

export function occurrenceDays(
  occurrence: EventOccurrence,
  todayKey: string,
  horizonDays = 370,
): string[] {
  if (!occurrence.startKey) return [];
  if (occurrence.pattern) {
    return recurringDays(occurrence, todayKey, horizonDays);
  }
  const endKey = occurrence.endKey ?? occurrence.startKey;
  return eachDay(occurrence.startKey, endKey);
}

export function recurringDescription(occurrence: EventOccurrence): string | null {
  const pattern = occurrence.pattern;
  if (!pattern) return null;
  if (pattern === 'daily') return 'Daily';
  if (pattern === 'weekly') return 'Every week';
  if (pattern === 'monthly') return 'Every month';
  if (pattern === 'yearly') return 'Every year';
  if (pattern === 'custom' && occurrence.weekdays?.length) {
    return `Every ${occurrence.weekdays.join(', ')}`;
  }
  return 'Recurring';
}

export function timeLabelFor(occurrence: {
  timeStart: string | null;
  timeEnd: string | null;
  afterPrayer: string | null;
  pattern: string | null;
}): string | null {
  const { timeStart, timeEnd, afterPrayer } = occurrence;
  if (timeStart && timeEnd) return `${timeStart} – ${timeEnd}`;
  if (timeStart) return `Starts ${timeStart}`;
  if (afterPrayer) return afterPrayer;
  if (occurrence.pattern) return 'Recurring';
  return 'All day';
}

export function eventDateLabel(
  occurrence: EventOccurrence,
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  if (occurrence.endKey && occurrence.endKey !== occurrence.startKey) {
    return formatDateRange(occurrence.startKey, occurrence.endKey, language);
  }
  if (occurrence.pattern) {
    const recurring = localizedRecurringLabel(occurrence, language);
    return recurring
      ? `${formatMonthDay(dateKey, language)} · ${recurring}`
      : formatMonthDay(dateKey, language);
  }
  return formatMonthDay(dateKey, language);
}

/* -------------------------------------------------------------------------
 * Language-aware labels for the Events screens. The feed content itself is
 * published text and stays as written; only the app's own chrome and the
 * dates it formats are translated.
 * ---------------------------------------------------------------------- */

const fill = (template: string, values: Record<string, string>): string =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, value),
    template,
  );

export const AUDIENCE_FILTER_KEYS: Record<EventAudienceFilter, string> = {
  all: 'events.all',
  brothers: 'events.brothers',
  sisters: 'events.sisters',
  'youth-children': 'events.youthChildren',
};

export function audienceFilterLabel(
  filter: EventAudienceFilter,
  language: AppLanguage = 'en',
): string {
  return translate(language, AUDIENCE_FILTER_KEYS[filter]);
}

const AUDIENCE_LABEL_KEYS: Record<EventAudienceGroup, string> = {
  brothers: 'events.audience.brothers',
  sisters: 'events.audience.sisters',
  youth: 'events.audience.youth',
  children: 'events.audience.children',
  mixed: 'events.audience.mixed',
};

/** The badge on a card: brothers, sisters, youth, children or everyone. */
export function eventAudienceLabel(
  event: MasjidEvent,
  language: AppLanguage = 'en',
): string {
  if (language === 'en' && event.audienceLabel) return event.audienceLabel;
  const words = event.audience.map((item) => item.toLowerCase());
  const hasBrothers = words.some(
    (item) => item.includes('brother') || item === 'men' || item === 'male',
  );
  const hasSisters = words.some(
    (item) => item.includes('sister') || item === 'women' || item === 'female',
  );
  if (event.audienceGroup === 'mixed' && !(hasBrothers && hasSisters)) {
    return translate(language, 'events.audience.everyone');
  }
  return translate(language, AUDIENCE_LABEL_KEYS[event.audienceGroup]);
}

const WEEKDAY_LABELS: Record<string, number> = WEEKDAY_TO_INDEX;

/** "Every Friday" and friends, in the chosen language. */
export function localizedRecurringLabel(
  occurrence: EventOccurrence,
  language: AppLanguage = 'en',
): string | null {
  const pattern = occurrence.pattern;
  if (!pattern) return null;
  if (pattern === 'daily') return translate(language, 'events.recurring.daily');
  if (pattern === 'weekly') {
    return fill(translate(language, 'events.recurring.weekly'), {
      day: formatWeekdayLong(occurrence.startKey, language),
    });
  }
  if (pattern === 'monthly') return translate(language, 'events.recurring.monthly');
  if (pattern === 'yearly') return translate(language, 'events.recurring.yearly');
  if (pattern === 'custom' && occurrence.weekdays?.length) {
    const days = occurrence.weekdays
      .map((day) => WEEKDAY_LABELS[day])
      .filter((index) => index !== undefined)
      .map((index) => formatWeekdayLong(addDaysToKey('2024-01-07', index), language));
    if (days.length > 0) {
      return fill(translate(language, 'events.recurring.weeklyList'), {
        days: days.join(', '),
      });
    }
  }
  return translate(language, 'events.recurring.recurring');
}

/** The occurrence that produced `event.nextDateKey`. */
function nextOccurrence(event: MasjidEvent): EventOccurrence | null {
  const key = event.nextDateKey;
  for (const occurrence of event.dates) {
    if (!occurrence.startKey || key < occurrence.startKey) continue;
    const pattern = occurrence.pattern;
    if (!pattern) {
      if (key <= (occurrence.endKey ?? occurrence.startKey)) return occurrence;
      continue;
    }
    if (pattern === 'daily') return occurrence;
    if (pattern === 'weekly') {
      if (weekdayIndex(key) === weekdayIndex(occurrence.startKey)) return occurrence;
      continue;
    }
    if (pattern === 'monthly') {
      if (key.slice(8, 10) === occurrence.startKey.slice(8, 10)) return occurrence;
      continue;
    }
    if (pattern === 'yearly') {
      if (key.slice(5, 10) === occurrence.startKey.slice(5, 10)) return occurrence;
      continue;
    }
    if (pattern === 'custom') {
      const weekdays = occurrence.weekdays ?? [];
      if (
        weekdays.length === 0 ||
        weekdays.some((day) => WEEKDAY_LABELS[day] === weekdayIndex(key))
      ) {
        return occurrence;
      }
      continue;
    }
    return occurrence;
  }
  return event.dates[0] ?? null;
}

/** The date line on a card, in the chosen language. */
export function eventDisplayDate(
  event: MasjidEvent,
  language: AppLanguage = 'en',
): string {
  const occurrence = nextOccurrence(event);
  const day = `${formatWeekdayShort(event.nextDateKey, language)} ${formatMonthDay(
    event.nextDateKey,
    language,
  )}`;
  if (occurrence?.pattern) {
    const recurring = localizedRecurringLabel(occurrence, language);
    return recurring ? `${day} · ${recurring}` : day;
  }
  if (occurrence?.endKey && occurrence.endKey !== occurrence.startKey) {
    return formatDateRange(occurrence.startKey, occurrence.endKey, language);
  }
  return day;
}

/** "6:00 PM – 8:00 PM", "Starts 6:00 PM" or the published prayer note. */
export function eventTimeLabel(
  event: MasjidEvent,
  language: AppLanguage = 'en',
): string | null {
  const occurrence = nextOccurrence(event);
  if (!occurrence) return event.timeLabel;
  const start = occurrence.timeStart
    ? formatTime12(occurrence.timeStart.slice(0, 5), language)
    : null;
  const end = occurrence.timeEnd
    ? formatTime12(occurrence.timeEnd.slice(0, 5), language)
    : null;
  if (start && end) return `${start} – ${end}`;
  if (start) {
    return fill(translate(language, 'events.time.starts'), { time: start });
  }
  if (occurrence.afterPrayer) return occurrence.afterPrayer;
  if (occurrence.pattern) return translate(language, 'events.time.recurring');
  return translate(language, 'events.time.allDay');
}

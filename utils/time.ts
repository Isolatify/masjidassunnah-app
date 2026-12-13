/**
 * All prayer times belong to the masjid's timezone (Australia/Sydney), even
 * when the phone is elsewhere. These helpers use the published AEST/AEDT
 * rules (first Sunday in October → first Sunday in April) so countdowns stay
 * correct through daylight-saving changes without relying on device locale.
 */

import { translate } from '@/constants/i18n';
import type { AppLanguage } from '@/types';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const LOCAL_WEEKDAYS: Record<AppLanguage, string[]> = {
  en: WEEKDAYS,
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
  zh: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
};

const LOCAL_WEEKDAYS_SHORT: Record<AppLanguage, string[]> = {
  en: WEEKDAYS_SHORT,
  ar: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  ur: ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'],
  zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
};

const LOCAL_MONTHS: Record<AppLanguage, string[]> = {
  en: MONTHS,
  ar: [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ],
  ur: [
    'جنوری',
    'فروری',
    'مارچ',
    'اپریل',
    'مئی',
    'جون',
    'جولائی',
    'اگست',
    'ستمبر',
    'اکتوبر',
    'نومبر',
    'دسمبر',
  ],
  bn: [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ],
  zh: [
    '1月',
    '2月',
    '3月',
    '4月',
    '5月',
    '6月',
    '7月',
    '8月',
    '9月',
    '10月',
    '11月',
    '12月',
  ],
};

const LOCAL_MONTHS_SHORT: Record<AppLanguage, string[]> = {
  en: MONTHS_SHORT,
  ar: LOCAL_MONTHS.ar,
  ur: LOCAL_MONTHS.ur,
  bn: LOCAL_MONTHS.bn,
  zh: LOCAL_MONTHS.zh,
};

const TIME_SUFFIX: Record<AppLanguage, { am: string; pm: string; gap: string }> =
  {
    en: { am: 'AM', pm: 'PM', gap: ' ' },
    ar: { am: 'ص', pm: 'م', gap: ' ' },
    ur: { am: 'ص', pm: 'ش', gap: ' ' },
    bn: { am: 'AM', pm: 'PM', gap: ' ' },
    zh: { am: '上午', pm: '下午', gap: '' },
  };


export const pad2 = (value: number) => String(value).padStart(2, '0');

export type DateParts = { year: number; month: number; day: number };

export function parseDateKey(dateKey: string): DateParts {
  const [year, month, day] = dateKey.split('-').map(Number);
  return { year, month, day };
}

export function makeDateKey(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Day of week for a calendar key, independent of the device timezone. */
export function weekdayIndex(dateKey: string): number {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function isFriday(dateKey: string): boolean {
  return weekdayIndex(dateKey) === 5;
}

function firstSunday(year: number, month: number): number {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return 1 + ((7 - firstWeekday) % 7);
}

/** Australian Eastern Daylight Time runs October → April. */
export function isSydneyDST(dateKey: string): boolean {
  const { year, month, day } = parseDateKey(dateKey);
  const dstStart = makeDateKey(year, 10, firstSunday(year, 10));
  const dstEnd = makeDateKey(year, 4, firstSunday(year, 4));
  return dateKey >= dstStart || dateKey < dstEnd;
}

/** Australia/Sydney UTC offset in milliseconds for an absolute instant. */
export function sydneyOffsetMs(utcMs: number): number {
  const approx = new Date(utcMs + 10 * HOUR_MS);
  const key = makeDateKey(
    approx.getUTCFullYear(),
    approx.getUTCMonth() + 1,
    approx.getUTCDate(),
  );
  return (isSydneyDST(key) ? 11 : 10) * HOUR_MS;
}

/** The current calendar day in Sydney. */
export function sydneyDateKey(now: Date = new Date()): string {
  const offset = sydneyOffsetMs(now.getTime());
  const wall = new Date(now.getTime() + offset);
  return makeDateKey(
    wall.getUTCFullYear(),
    wall.getUTCMonth() + 1,
    wall.getUTCDate(),
  );
}

/** Minutes since midnight in Sydney. */
export function sydneyMinutes(now: Date = new Date()): number {
  const offset = sydneyOffsetMs(now.getTime());
  const wall = new Date(now.getTime() + offset);
  return wall.getUTCHours() * 60 + wall.getUTCMinutes();
}

/** Absolute Date for a Sydney wall-clock time on a given day. */
export function zonedDate(dateKey: string, time: string): Date {
  const { year, month, day } = parseDateKey(dateKey);
  const [hours, minutes] = time.split(':').map(Number);
  const offsetHours = isSydneyDST(dateKey) ? 11 : 10;
  return new Date(Date.UTC(year, month - 1, day, hours - offsetHours, minutes));
}

export function addDaysToKey(dateKey: string, days: number): string {
  const { year, month, day } = parseDateKey(dateKey);
  const next = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS);
  return makeDateKey(
    next.getUTCFullYear(),
    next.getUTCMonth() + 1,
    next.getUTCDate(),
  );
}

export function startOfWeekKey(dateKey: string, weekStartsOn = 1): string {
  const weekday = weekdayIndex(dateKey);
  const diff = (weekday - weekStartsOn + 7) % 7;
  return addDaysToKey(dateKey, -diff);
}

export function weekKeys(startKey: string, count = 7): string[] {
  return Array.from({ length: count }, (_, index) =>
    addDaysToKey(startKey, index),
  );
}

export function formatWeekdayLong(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  return LOCAL_WEEKDAYS[language][weekdayIndex(dateKey)];
}

export function formatWeekdayShort(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  return LOCAL_WEEKDAYS_SHORT[language][weekdayIndex(dateKey)];
}

export function formatMonthDay(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  const { month, day } = parseDateKey(dateKey);
  if (language === 'zh') return `${LOCAL_MONTHS.zh[month - 1]}${day}日`;
  return `${day} ${LOCAL_MONTHS_SHORT[language][month - 1]}`;
}

export function formatDateLong(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  const { month, day } = parseDateKey(dateKey);
  const weekday = formatWeekdayLong(dateKey, language);
  if (language === 'zh') {
    return `${LOCAL_MONTHS.zh[month - 1]}${day}日 ${weekday}`;
  }
  const comma = language === 'ar' || language === 'ur' ? '،' : ',';
  return `${weekday}${comma} ${day} ${LOCAL_MONTHS[language][month - 1]}`;
}

export function formatDateFull(
  dateKey: string,
  language: AppLanguage = 'en',
): string {
  const { year } = parseDateKey(dateKey);
  return `${formatDateLong(dateKey, language)} ${year}`;
}

export function formatDateRange(
  startKey: string,
  endKey: string,
  language: AppLanguage = 'en',
): string {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  if (start.year !== end.year) {
    return `${formatMonthDay(startKey, language)} ${start.year} – ${formatMonthDay(
      endKey,
      language,
    )} ${end.year}`;
  }
  if (start.month === end.month) {
    if (language === 'zh') {
      return `${LOCAL_MONTHS.zh[end.month - 1]}${start.day}–${end.day}日`;
    }
    return `${start.day}–${end.day} ${
      LOCAL_MONTHS_SHORT[language][end.month - 1]
    }`;
  }
  return `${formatMonthDay(startKey, language)} – ${formatMonthDay(
    endKey,
    language,
  )}`;
}

export function monthKeyOf(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function monthsInRange(dateKeys: string[]): { year: number; month: number }[] {
  const unique = new Map<string, { year: number; month: number }>();
  for (const key of dateKeys) {
    const { year, month } = parseDateKey(key);
    unique.set(`${year}-${month}`, { year, month });
  }
  return [...unique.values()];
}

export function timeToMinutes(time: string): number {
  const clean = time.trim().slice(0, 5);
  const [hours, minutes] = clean.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return -1;
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(normalized / 60))}:${pad2(normalized % 60)}`;
}

export function addMinutesToTime(time: string, minutes: number): string {
  return minutesToTime(timeToMinutes(time) + minutes);
}

/** "20:05" → "8:05 PM" */
export function formatTime12(
  time: string,
  language: AppLanguage = 'en',
): string {
  const minutes = timeToMinutes(time);
  if (minutes < 0) return '--:--';
  const hours24 = Math.floor(minutes / 60);
  const mm = minutes % 60;
  const suffix = TIME_SUFFIX[language];
  const words = hours24 >= 12 ? suffix.pm : suffix.am;
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const gap = suffix.gap;
  if (language === 'zh') return `${words}${hours12}:${pad2(mm)}`;
  return `${hours12}:${pad2(mm)}${gap}${words}`;
}

/** Removes AlAdhan's "(AEDT)" suffix and normalises to "HH:mm". */
export function cleanApiTime(value: string | undefined): string {
  if (!value) return '--:--';
  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (!match) return '--:--';
  return `${pad2(Number(match[1]))}:${match[2]}`;
}

export type CountdownParts = {
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
};

export function countdownParts(target: Date, nowMs: number): CountdownParts {
  const total = Math.max(0, Math.floor((target.getTime() - nowMs) / 1000));
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    totalSeconds: total,
  };
}

export function formatCountdown(parts: CountdownParts): {
  hours: string;
  minutes: string;
  seconds: string;
} {
  return {
    hours: pad2(parts.hours),
    minutes: pad2(parts.minutes),
    seconds: pad2(parts.seconds),
  };
}

/** "2h 14m" or "45m" for compact labels. */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function relativeDayLabel(
  dateKey: string,
  today: string,
  language: AppLanguage = 'en',
): string {
  if (dateKey === today) return translate(language, 'common.today');
  if (dateKey === addDaysToKey(today, 1)) {
    return translate(language, 'common.tomorrow');
  }
  if (dateKey === addDaysToKey(today, -1)) {
    return translate(language, 'common.yesterday');
  }
  return `${formatWeekdayShort(dateKey, language)} ${formatMonthDay(
    dateKey,
    language,
  )}`;
}

export function isBetweenKeys(key: string, start: string, end: string): boolean {
  return key >= start && key <= end;
}

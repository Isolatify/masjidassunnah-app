import type { DayTimetable, NextPrayerInfo, PrayerEntry } from '@/types';
import { addDaysToKey, sydneyDateKey, zonedDate } from './time';

/**
 * Finds the next prayer (or iqamah) in Sydney time. Only real timetable
 * values are compared; if tomorrow's timetable is missing, no countdown is
 * invented.
 */
export function resolveNextPrayer(
  days: DayTimetable[],
  now: Date = new Date(),
): NextPrayerInfo | null {
  const nowMs = now.getTime();
  const todayKey = sydneyDateKey(now);
  const byDate = new Map(days.map((day) => [day.dateKey, day]));
  const today = byDate.get(todayKey);
  if (!today) return null;

  const ordered = today.prayers.filter((prayer) => !prayer.isSunrise);
  let current: PrayerEntry | null = null;

  for (const prayer of ordered) {
    const athanAt = zonedDate(todayKey, prayer.time);
    if (nowMs < athanAt.getTime()) {
      return {
        prayer,
        phase: 'athan',
        target: athanAt,
        dateKey: todayKey,
        isTomorrow: false,
        currentPrayer: current,
      };
    }

    current = prayer;

    if (prayer.iqamah) {
      const iqamahAt = zonedDate(todayKey, prayer.iqamah);
      if (nowMs < iqamahAt.getTime()) {
        return {
          prayer,
          phase: 'iqamah',
          target: iqamahAt,
          dateKey: todayKey,
          isTomorrow: false,
          currentPrayer: current,
        };
      }
    }
  }

  const tomorrowKey = addDaysToKey(todayKey, 1);
  const tomorrow = byDate.get(tomorrowKey);
  const fajr = tomorrow?.prayers.find((prayer) => prayer.key === 'fajr');
  if (!tomorrow || !fajr) return null;

  return {
    prayer: fajr,
    phase: 'athan',
    target: zonedDate(tomorrowKey, fajr.time),
    dateKey: tomorrowKey,
    isTomorrow: true,
    currentPrayer: current ?? ordered[ordered.length - 1] ?? null,
  };
}

/** 0–1 progress from the last prayer that started to the next one. */
export function prayerProgress(
  next: NextPrayerInfo,
  today: DayTimetable | null,
  nowMs: number,
): number {
  if (!today) return 0;
  const startCandidates = today.prayers.filter((prayer) => {
    if (prayer.isSunrise) return false;
    return zonedDate(today.dateKey, prayer.time).getTime() <= nowMs;
  });
  const startPrayer = startCandidates[startCandidates.length - 1];
  if (!startPrayer) return 0;

  const start = zonedDate(today.dateKey, startPrayer.time).getTime();
  const end = next.target.getTime();
  if (end <= start) return 0;
  return Math.min(1, Math.max(0, (nowMs - start) / (end - start)));
}

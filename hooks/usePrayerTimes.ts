import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '@/providers/SettingsProvider';
import {
  getAvailableRange,
  getTimetable,
  PrayerDataError,
} from '@/services/prayerService';
import type { DayTimetable } from '@/types';

type PrayerTimesState = {
  days: DayTimetable[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  stale: boolean;
  fetchedAt: number | null;
  range: { from: string; to: string } | null;
};

/** Default check while the app is open: once a minute. */
const BASE_REFRESH_MS = 60_000;

export function usePrayerTimes(dateKeys: string[]) {
  const { settings } = useSettings();
  const signature = dateKeys.join(',');
  // "As soon as changes are found" polls every minute; the other choices
  // stretch that check to the interval the person picked in Settings.
  const refreshMs = Math.max(
    BASE_REFRESH_MS,
    (settings.refreshMinutes || 1) * BASE_REFRESH_MS,
  );
  const [state, setState] = useState<PrayerTimesState>({
    days: [],
    loading: true,
    refreshing: false,
    error: null,
    stale: false,
    fetchedAt: null,
    range: null,
  });
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(
    async (force = false) => {
      const keys = signature.split(',');
      setState((current) => ({
        ...current,
        loading: current.days.length === 0,
        refreshing: force,
        error: force ? current.error : null,
      }));
      try {
        const days = await getTimetable(keys, { force });
        if (!mounted.current) return;
        if (days.length === 0) {
          throw new PrayerDataError();
        }
        setState({
          days,
          loading: false,
          refreshing: false,
          error: null,
          stale: days.some((day) => day.fromCache),
          fetchedAt: Date.now(),
          range: getAvailableRange(),
        });
      } catch (error) {
        if (!mounted.current) return;
        setState((current) => ({
          ...current,
          loading: false,
          refreshing: false,
          error:
            error instanceof Error
              ? error.message
              : 'Prayer times are unavailable right now.',
        }));
      }
    },
    [signature],
  );

  useEffect(() => {
    load();
    const timer = setInterval(() => load(false), refreshMs);
    return () => clearInterval(timer);
  }, [load, refreshMs]);

  const refresh = useCallback(() => load(true), [load]);

  return { ...state, refresh };
}

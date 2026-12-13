import { useCallback, useEffect, useRef, useState } from 'react';
import { getEvents } from '@/services/eventService';
import { notifyNewEvents } from '@/services/notificationService';
import { useSettings } from '@/providers/SettingsProvider';
import type { MasjidEvent } from '@/types';

type EventsState = {
  events: MasjidEvent[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  stale: boolean;
};

export function useEvents() {
  const { settings } = useSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const [state, setState] = useState<EventsState>({
    events: [],
    loading: true,
    refreshing: false,
    error: null,
    stale: false,
  });
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (force = false) => {
    setState((current) => ({
      ...current,
      loading: current.events.length === 0,
      refreshing: force,
    }));
    try {
      const result = await getEvents({ force });
      if (!mounted.current) return;
      notifyNewEvents(result.events, settingsRef.current).catch(() => undefined);
      setState({
        events: result.events,
        loading: false,
        refreshing: false,
        error: null,
        stale: result.stale,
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
            : 'Cannot load events right now.',
      }));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { ...state, refresh };
}

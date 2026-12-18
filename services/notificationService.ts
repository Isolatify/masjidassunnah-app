import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  EVENTS_SEEN_KEY,
  NOTIFICATION_IDS_KEY,
  SITE,
} from '@/constants/config';
import type { AppSettings, MasjidEvent } from '@/types';
import {
  addDaysToKey,
  addMinutesToTime,
  formatTime12,
  sydneyDateKey,
  weekKeys,
  zonedDate,
} from '@/utils/time';
import { getDailyHadith } from './hadithService';
import { getTimetable } from './prayerService';

export const notificationsSupported = Platform.OS !== 'web';

/** Number of days scheduled ahead, kept under the iOS pending limit. */
const SCHEDULE_DAYS = 5;
const CHANNEL_ID = 'prayer';
const HADITH_CHANNEL_ID = 'hadith';
const EVENT_CHANNEL_ID = 'events';
const HADITH_HOUR = 9;

if (notificationsSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Prayer reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: 'default',
    vibrationPattern: [0, 200],
    lightColor: '#026839',
  }).catch(() => undefined);
  await Notifications.setNotificationChannelAsync(HADITH_CHANNEL_ID, {
    name: 'Hadith of the day',
    importance: Notifications.AndroidImportance.LOW,
    lightColor: '#C7A84B',
  }).catch(() => undefined);
  await Notifications.setNotificationChannelAsync(EVENT_CHANNEL_ID, {
    name: 'New events',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#026839',
  }).catch(() => undefined);
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;

  await ensureChannels();

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;
  if (!existing.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Every schedule belongs to this app, so the OS is the source of truth for
 * what is pending. Cancelling against the device (instead of only the ids we
 * saved last time) removes duplicates a previous run, a crash or an older
 * build left behind, and makes a launch-time sync idempotent.
 */
async function cancelScheduled(): Promise<void> {
  if (!notificationsSupported) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Nothing scheduled, or the scheduler is unavailable: nothing to clear.
  }
  // The ids are all useless now; the stored list is only kept for migrations.
  await AsyncStorage.removeItem(NOTIFICATION_IDS_KEY).catch(() => undefined);
}

type SyncResult = {
  supported: boolean;
  scheduled: number;
  permissionDenied: boolean;
};

/**
 * Rebuilds are slow (a network fetch plus dozens of schedules), so more than
 * one was always in flight: launch, Silent in Mosque and every switch each
 * started their own pass. Two passes that both insert the same five days is
 * exactly how one reminder arrived four times. Only one pass may run at a
 * time, and calls made during it collapse into a single follow-up pass that
 * uses the newest settings.
 */
let running: Promise<SyncResult> | null = null;
let queued: { settings: AppSettings; done: Promise<SyncResult> } | null = null;

function startRun(settings: AppSettings): Promise<SyncResult> {
  const done = rebuild(settings).finally(() => {
    if (running === done) running = null;
  });
  running = done;
  return done;
}

/** Rebuilds the reminder schedule from the settings given. */
export function syncNotifications(settings: AppSettings): Promise<SyncResult> {
  if (!notificationsSupported) {
    return Promise.resolve({
      supported: false,
      scheduled: 0,
      permissionDenied: false,
    });
  }

  // Nothing is running: go now, with a fresh copy of the settings.
  if (!running) return startRun({ ...settings });

  // A pass is running. Remember only the newest wish, then run it once that
  // pass has finished, so the last tap is always the one that wins.
  if (queued) {
    queued.settings = { ...settings };
    return queued.done;
  }

  const entry = {
    settings: { ...settings },
    done: Promise.resolve(null as unknown as SyncResult),
  };
  entry.done = running
    .catch(() => null)
    .then(() => {
      queued = null;
      return startRun(entry.settings);
    });
  queued = entry;
  return entry.done;
}

const anyPrayerReminder = (settings: AppSettings) =>
  settings.prayerReminders ||
  settings.iqamahReminders ||
  settings.shuruqReminders ||
  settings.liveReminders ||
  settings.hadithReminders;

type ScheduledInput = {
  title: string;
  body: string;
  date: Date;
  channelId: string;
  data: Record<string, unknown>;
};

async function scheduleMany(
  items: ScheduledInput[],
): Promise<string[]> {
  const ids: string[] = [];
  for (const item of items) {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: item.title,
          body: item.body,
          sound: 'default',
          data: item.data,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: item.date,
          channelId: item.channelId,
        },
      });
      ids.push(id);
    } catch {
      // Keep scheduling the remaining reminders.
    }
  }
  return ids;
}

/**
 * Schedules real local reminders for the next five days from the fetched
 * timetable. Nothing is scheduled when the feed is unreachable, so times are
 * never invented.
 */
async function rebuild(settings: AppSettings): Promise<SyncResult> {
  await cancelScheduled();

  if (!anyPrayerReminder(settings) && !settings.eventReminders) {
    return { supported: true, scheduled: 0, permissionDenied: false };
  }

  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    return { supported: true, scheduled: 0, permissionDenied: true };
  }

  await ensureChannels();

  const now = Date.now();
  const pending: ScheduledInput[] = [];

  const todayKey = sydneyDateKey();
  const keys = weekKeys(todayKey, SCHEDULE_DAYS);
  const tomorrow = addDaysToKey(todayKey, 1);
  if (!keys.includes(tomorrow)) keys.push(tomorrow);

  let days = [] as Awaited<ReturnType<typeof getTimetable>>;
  try {
    days = await getTimetable(keys);
  } catch {
    days = [];
  }

  for (const day of days) {
    for (const prayer of day.prayers) {
      if (prayer.isSunrise) continue;

      if (settings.prayerReminders) {
        const target = zonedDate(day.dateKey, prayer.time);
        if (target.getTime() > now + 60_000) {
          pending.push({
            title: `${prayer.name} — ${formatTime12(prayer.time)}`,
            body: prayer.iqamah
              ? `Athan at ${SITE.name}. Iqamah at ${formatTime12(prayer.iqamah)}.`
              : `Athan at ${SITE.name}.`,
            date: target,
            channelId: CHANNEL_ID,
            data: { type: 'athan', dateKey: day.dateKey, prayer: prayer.key },
          });
        }
      }

      if (settings.iqamahReminders && prayer.iqamah) {
        const target = zonedDate(day.dateKey, prayer.iqamah);
        if (target.getTime() > now + 60_000) {
          pending.push({
            title: `${prayer.name} Iqamah — ${formatTime12(prayer.iqamah)}`,
            body: `The jamaah is beginning at ${SITE.name}.`,
            date: target,
            channelId: CHANNEL_ID,
            data: { type: 'iqamah', dateKey: day.dateKey, prayer: prayer.key },
          });
        }
      }

      if (settings.liveReminders) {
        // The jamaah starts two minutes after the athan.
        const liveAt = addMinutesToTime(prayer.time, 2);
        const target = zonedDate(day.dateKey, liveAt);
        if (target.getTime() > now + 60_000) {
          pending.push({
            title: `Live now · ${prayer.name}`,
            body: `The jamaah is praying now at ${SITE.name}.`,
            date: target,
            channelId: CHANNEL_ID,
            data: { type: 'live', dateKey: day.dateKey, prayer: prayer.key },
          });
        }
      }
    }

    if (settings.shuruqReminders) {
      const sunrise = day.prayers.find((prayer) => prayer.isSunrise);
      if (sunrise && sunrise.time !== '--:--') {
        const target = zonedDate(
          day.dateKey,
          addMinutesToTime(sunrise.time, 15),
        );
        if (target.getTime() > now + 60_000) {
          pending.push({
            title: 'Shuruq + 15 minutes',
            body: 'The sun has risen. Fajr time has ended.',
            date: target,
            channelId: CHANNEL_ID,
            data: { type: 'shuruq', dateKey: day.dateKey },
          });
        }
      }
    }
  }

  if (settings.hadithReminders) {
    for (const dateKey of keys) {
      const target = zonedDate(dateKey, `${String(HADITH_HOUR).padStart(2, '0')}:00`);
      if (target.getTime() <= now + 60_000) continue;
      let body = 'Open the app to read today\u2019s hadith.';
      try {
        const hadith = await getDailyHadith(dateKey);
        body = `${hadith.text.slice(0, 160)}${hadith.text.length > 160 ? '…' : ''}`;
      } catch {
        // Keep the generic body.
      }
      pending.push({
        title: 'Hadith of the day',
        body,
        date: target,
        channelId: HADITH_CHANNEL_ID,
        data: { type: 'hadith', dateKey },
      });
    }
  }

  // Two switches can describe the same moment (Live and the athan overlap
  // when iqamah follows immediately). One alert per moment, never a stack.
  const seen = new Set<string>();
  const unique = pending.filter((item) => {
    const key = `${item.date.getTime()}|${item.title}|${item.channelId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const ids = await scheduleMany(unique);

  await AsyncStorage.setItem(
    NOTIFICATION_IDS_KEY,
    JSON.stringify(ids),
  ).catch(() => undefined);

  return {
    supported: true,
    scheduled: ids.length,
    permissionDenied: false,
  };
}

/** How many reminders the phone currently holds, for the settings screen. */
export async function countScheduled(): Promise<number> {
  if (!notificationsSupported) return 0;
  try {
    const all = await Notifications.getAllScheduledNotificationsAsync();
    return all.length;
  } catch {
    return 0;
  }
}

/** Shows one notification when the events feed publishes something new. */
export async function notifyNewEvents(
  events: MasjidEvent[],
  settings: AppSettings,
): Promise<boolean> {
  if (!notificationsSupported || !settings.eventReminders) return false;
  if (events.length === 0) return false;

  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return false;

  const ids = events.map((event) => event.id).sort();
  let seen: string[] = [];
  try {
    const raw = await AsyncStorage.getItem(EVENTS_SEEN_KEY);
    seen = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    seen = [];
  }

  await AsyncStorage.setItem(EVENTS_SEEN_KEY, JSON.stringify(ids)).catch(
    () => undefined,
  );

  if (seen.length === 0) return false;

  const fresh = events.filter((event) => !seen.includes(event.id));
  if (fresh.length === 0) return false;

  await ensureChannels();
  const first = fresh[0];
  await Notifications.scheduleNotificationAsync({
    content: {
      title: fresh.length === 1 ? 'New event at the masjid' : `${fresh.length} new events`,
      body: first.title,
      data: { type: 'event', id: first.id },
    },
    trigger: null,
  }).catch(() => undefined);

  return true;
}

export async function clearNotifications(): Promise<void> {
  await cancelScheduled();
}

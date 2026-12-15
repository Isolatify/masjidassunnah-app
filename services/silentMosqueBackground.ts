import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { SETTINGS_STORAGE_KEY } from '@/constants/config';
import { silentMode } from '@/modules/silent-mode';
import type { AppSettings } from '@/types';
import { syncNotifications } from '@/services/notificationService';
import { syncHomeWidgets } from '@/services/widgetService';

export const SILENT_MOSQUE_GEOFENCE_TASK = 'masjid-silent-mosque-geofence-v1';
export const SILENT_MOSQUE_INSIDE_KEY = 'masjid.silent.inside.v1';
export const SILENT_MOSQUE_ORIGINAL_RINGER_KEY = 'masjid.silent.original-ringer.v1';

const MASJID_REGION_ID = 'masjid-as-sunnah';
const MASJID_RADIUS_M = 160;

async function setAndroidSilence(inside: boolean) {
  if (Platform.OS !== 'android' || !silentMode.available()) return;
  if (inside) {
    if (!silentMode.hasPolicyAccess()) return;
    const currentMode = silentMode.getRingerMode();
    if (currentMode === 'silent') return;
    const savedMode = await AsyncStorage.getItem(SILENT_MOSQUE_ORIGINAL_RINGER_KEY);
    if (!savedMode) {
      await AsyncStorage.setItem(SILENT_MOSQUE_ORIGINAL_RINGER_KEY, currentMode);
    }
    silentMode.setRingerMode('silent');
    return;
  }

  const savedMode = await AsyncStorage.getItem(SILENT_MOSQUE_ORIGINAL_RINGER_KEY);
  if (!savedMode || !silentMode.hasPolicyAccess()) return;
  if (silentMode.getRingerMode() === 'silent') {
    silentMode.setRingerMode(savedMode === 'vibrate' ? 'vibrate' : 'normal');
  }
  await AsyncStorage.removeItem(SILENT_MOSQUE_ORIGINAL_RINGER_KEY);
}

if (!TaskManager.isTaskDefined(SILENT_MOSQUE_GEOFENCE_TASK)) {
  TaskManager.defineTask(SILENT_MOSQUE_GEOFENCE_TASK, async ({ data, error }) => {
    if (error || !data || Platform.OS !== 'android') return;
    const payload = data as {
      eventType?: Location.GeofencingEventType;
      region?: Location.LocationRegion;
    };
    if (payload.region?.identifier !== MASJID_REGION_ID) return;

    let settings: AppSettings | null = null;
    try {
      const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
      settings = raw ? (JSON.parse(raw) as AppSettings) : null;
    } catch {
      return;
    }
    if (!settings?.silentInMosque) return;

    const inside = payload.eventType === Location.GeofencingEventType.Enter;
    if (
      payload.eventType !== Location.GeofencingEventType.Enter &&
      payload.eventType !== Location.GeofencingEventType.Exit
    ) return;

    await AsyncStorage.setItem(SILENT_MOSQUE_INSIDE_KEY, String(inside)).catch(() => undefined);
    await setAndroidSilence(inside);
    await syncNotifications(settings, inside).catch(() => undefined);
    await syncHomeWidgets(true).catch(() => undefined);
  });
}

export async function ensureMasjidGeofence() {
  if (Platform.OS !== 'android') return;
  const started = await Location.hasStartedGeofencingAsync(SILENT_MOSQUE_GEOFENCE_TASK);
  if (started) return;
  await Location.startGeofencingAsync(SILENT_MOSQUE_GEOFENCE_TASK, [{
    identifier: MASJID_REGION_ID,
    latitude: -33.919,
    longitude: 151.078,
    radius: MASJID_RADIUS_M,
    notifyOnEnter: true,
    notifyOnExit: true,
  }]);
}

export async function stopMasjidGeofence() {
  if (Platform.OS !== 'android') return;
  if (await Location.hasStartedGeofencingAsync(SILENT_MOSQUE_GEOFENCE_TASK)) {
    await Location.stopGeofencingAsync(SILENT_MOSQUE_GEOFENCE_TASK);
  }
}

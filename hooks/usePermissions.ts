import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import { notificationsSupported } from '@/services/notificationService';

export type PermissionState =
  | 'granted'
  | 'denied'
  | 'undetermined'
  | 'unsupported';

function toState(
  status: string | undefined,
  canAskAgain: boolean,
  supported = true,
): PermissionState {
  if (!supported) return 'unsupported';
  if (status === 'granted') return 'granted';
  if (status === 'undetermined' || canAskAgain) return 'undetermined';
  return 'denied';
}

/**
 * Live status of the two device permissions the app uses. Each one can be
 * requested from inside the app, and the phone's own settings page is one tap
 * away when the system will no longer show a prompt.
 */
/** Browsers can ask for location too, so the web preview is honest. */
const locationSupported =
  Platform.OS !== 'web' ||
  (typeof navigator !== 'undefined' && 'geolocation' in navigator);

export function usePermissions() {
  const [notifications, setNotifications] = useState<PermissionState>(
    notificationsSupported ? 'undetermined' : 'unsupported',
  );
  const [location, setLocation] = useState<PermissionState>(
    locationSupported ? 'undetermined' : 'unsupported',
  );
  const [busy, setBusy] = useState<'notifications' | 'location' | null>(null);

  const refresh = useCallback(async () => {
    if (notificationsSupported) {
      try {
        const status = await Notifications.getPermissionsAsync();
        setNotifications(
          toState(status.status, Boolean(status.canAskAgain)),
        );
      } catch {
        setNotifications('unsupported');
      }
    }

    if (locationSupported) {
      try {
        const status = await Location.getForegroundPermissionsAsync();
        setLocation(
          toState(String(status.status), status.canAskAgain !== false),
        );
      } catch {
        setLocation('unsupported');
      }
    }
  }, []);

  useEffect(() => {
    refresh().catch(() => undefined);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh().catch(() => undefined);
    });
    return () => subscription.remove();
  }, [refresh]);

  const requestNotifications = useCallback(async () => {
    setBusy('notifications');
    try {
      if (notificationsSupported) {
        await Notifications.requestPermissionsAsync();
      } else if (Platform.OS === 'web' && typeof Notification !== 'undefined') {
        // The browser can ask too, so the preview is honest about the state.
        await Notification.requestPermission();
      }
    } catch {
      // The status refresh below reports the outcome.
    } finally {
      await refresh().catch(() => undefined);
      setBusy(null);
    }
  }, [refresh]);

  const requestLocation = useCallback(async () => {
    setBusy('location');
    try {
      await Location.requestForegroundPermissionsAsync();
    } catch {
      // The status refresh below reports the outcome.
    } finally {
      await refresh().catch(() => undefined);
      setBusy(null);
    }
  }, [refresh]);

  const openSettings = useCallback(() => {
    Linking.openSettings().catch(() => undefined);
  }, []);

  return {
    notifications,
    location,
    busy,
    ready: true,
    refresh,
    requestNotifications,
    requestLocation,
    openSettings,
  };
}

export const PERMISSION_COPY: Record<
  PermissionState,
  { label: string; detail: string }
> = {
  granted: { label: 'Allowed', detail: 'This phone grants the permission.' },
  denied: {
    label: 'Blocked',
    detail: 'Open your phone settings for Masjid As-Sunnah to allow it.',
  },
  undetermined: {
    label: 'Not asked yet',
    detail: 'Tap Allow to ask your phone now.',
  },
  unsupported: {
    label: 'Phone app only',
    detail: 'This permission works in the iOS and Android app, not in the web preview.',
  },
};

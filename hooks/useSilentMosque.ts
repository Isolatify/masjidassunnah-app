import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { PRAYER_CONFIG } from '@/constants/config';
import { useSettings } from '@/providers/SettingsProvider';

const MASJID_RADIUS_M = 160;
const ANY_MASJID_RADIUS_M = 260;
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

export function distanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const radius = 6_371_000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

type AnyMasjid = { name: string; distance: number } | null;

/** Asks Overpass for the nearest place of worship tagged as a mosque. */
async function nearestMasjid(
  latitude: number,
  longitude: number,
): Promise<AnyMasjid> {
  const query = `[out:json][timeout:12];(
    node["amenity"="place_of_worship"]["religion"="muslim"](around:${ANY_MASJID_RADIUS_M},${latitude},${longitude});
    way["amenity"="place_of_worship"]["religion"="muslim"](around:${ANY_MASJID_RADIUS_M},${latitude},${longitude});
  );out center 5;`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9_000);
  try {
    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'text/plain' },
      body: query,
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      elements?: {
        lat?: number;
        lon?: number;
        center?: { lat: number; lon: number };
        tags?: { name?: string };
      }[];
    };
    let best: AnyMasjid = null;
    for (const element of payload.elements ?? []) {
      const lat = element.lat ?? element.center?.lat;
      const lon = element.lon ?? element.center?.lon;
      if (typeof lat !== 'number' || typeof lon !== 'number') continue;
      const distance = distanceMeters(latitude, longitude, lat, lon);
      if (distance <= ANY_MASJID_RADIUS_M && (!best || distance < best.distance)) {
        best = {
          name: element.tags?.name ?? 'a masjid near you',
          distance,
        };
      }
    }
    return best;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

type SilentMosqueState = {
  /** The phone is inside the selected masjid radius. */
  inside: boolean;
  /** Metres to Masjid As-Sunnah, when a position is known. */
  distance: number | null;
  /** Name of the nearby masjid when the "all masajid" scope matched. */
  nearbyName: string | null;
  /** A fix is being requested right now. */
  checking: boolean;
  /** Location was refused, so presence cannot be known. */
  locationDenied: boolean;
  recheck: () => void;
};

/**
 * Presence detection for Silent in Mosque. A foreground position fix decides
 * whether the phone is inside the masjid. Android can then be put in silent
 * mode; iOS gets a notification asking the person to silence it.
 */
export function useSilentMosque(): SilentMosqueState {
  const { settings } = useSettings();
  const [inside, setInside] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [nearbyName, setNearbyName] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const promptedRef = useRef(false);

  const check = useCallback(async () => {
    if (!settings.silentInMosque || Platform.OS === 'web') {
      setInside(false);
      setDistance(null);
      return;
    }
    setChecking(true);
    try {
      const permission = await Location.getForegroundPermissionsAsync();
      if (!permission.granted) {
        const asked = await Location.requestForegroundPermissionsAsync();
        if (!asked.granted) {
          setLocationDenied(true);
          setInside(false);
          return;
        }
      }
      setLocationDenied(false);
      const position =
        (await Location.getLastKnownPositionAsync({ maxAge: 5 * 60_000 })) ??
        (await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }));
      const { latitude, longitude } = position.coords;
      const toMasjid = distanceMeters(
        latitude,
        longitude,
        PRAYER_CONFIG.location.latitude,
        PRAYER_CONFIG.location.longitude,
      );
      setDistance(toMasjid);

      let matched = toMasjid <= MASJID_RADIUS_M;
      let name: string | null = null;

      if (!matched && settings.silentScope === 'all') {
        const nearest = await nearestMasjid(latitude, longitude);
        if (nearest) {
          matched = true;
          name = nearest.name;
        }
      }

      setNearbyName(name);
      setInside(matched);

      if (matched && Platform.OS === 'ios' && !promptedRef.current) {
        promptedRef.current = true;
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'You are at the masjid',
            body: 'Please silence your phone for prayer.',
          },
          trigger: null,
        }).catch(() => undefined);
      }
    } catch {
      // Keep the last known state; a failed fix is not evidence of absence.
    } finally {
      setChecking(false);
    }
  }, [settings.silentInMosque, settings.silentScope]);

  useEffect(() => {
    check().catch(() => undefined);
    if (!settings.silentInMosque) return;
    const timer = setInterval(() => {
      check().catch(() => undefined);
    }, 120_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check().catch(() => undefined);
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [check, settings.silentInMosque]);

  return { inside, distance, nearbyName, checking, locationDenied, recheck: check };
}

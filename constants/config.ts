import { Platform } from 'react-native';

/**
 * Build-time URLs. The web build talks to its own origin (the deploy worker
 * proxies the masjid hosts); the native build always needs an absolute URL,
 * because there is no page origin to resolve `/api/...` against.
 */
function endpoint(
  envValue: string | undefined,
  fallback: string,
  webProxy: string,
): string {
  const picked = envValue?.trim() || fallback;
  if (Platform.OS !== 'web') {
    // A relative proxy path only works in a browser. Never send it from the app.
    return picked.startsWith('http') ? picked : fallback;
  }
  if (!picked.startsWith('/')) return picked;
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  return origin.startsWith('http') ? `${origin}${picked || webProxy}` : picked;
}

export const SITE = {
  name: 'Masjid As-Sunnah',
  shortName: 'Masjid As-Sunnah',
  arabicName: 'مسجد السنة',
  tagline: 'A house of worship, knowledge and community',
  city: 'Lakemba',
  region: 'NSW',
  address: '132–136 Haldon St, Lakemba NSW 2195, Australia',
  addressShort: '132–136 Haldon St, Lakemba NSW 2195',
  phone: '+61 484 518 332',
  phoneHref: 'tel:+61484518332',
  email: 'info@masjidassunnah.com.au',
  emailHref: 'mailto:info@masjidassunnah.com.au',
  website: 'https://masjidassunnah.vercel.app',
  mapsUrl:
    'https://www.google.com/maps/search/Masjid+As-Sunnah+132+Haldon+St+Lakemba',
  socials: {
    facebook: 'https://www.facebook.com/masjidassunnahlakemba/',
    instagram: 'https://www.instagram.com/masjid.as.sunnah/',
    youtube: 'https://www.youtube.com/@MasjidAsSunnahLakemba',
  },
} as const;

export const APP = {
  version: '1.0.0',
  privacyUpdated: 'December 2026',
} as const;

/**
 * The masjid's published timetable. Masjidbox is the source used on the
 * masjid website and on the digital screens inside the masjid.
 */
export const PRAYER_CONFIG = {
  location: {
    name: SITE.name,
    city: SITE.city,
    region: SITE.region,
    country: 'Australia',
    latitude: -33.919,
    longitude: 151.078,
    timezone: 'Australia/Sydney',
  },
} as const;

export const PRAYER_MCP = {
  url: endpoint(
    process.env.EXPO_PUBLIC_PRAYER_MCP_URL,
    'https://mcp.masjidbox.com/public',
    '/api/prayer',
  ),
  masjidId: 'msj_qh4hneg623',
  pageUrl: 'https://masjidbox.com/prayer-times/masjidassunnah',
} as const;

/**
 * The masjid's published events feed (same source as the website's Events
 * page). The app never invents events: when the feed has nothing upcoming,
 * the Events screen shows an honest empty state.
 */
export const EVENTS_FEED_URL = endpoint(
  process.env.EXPO_PUBLIC_EVENTS_FEED_URL,
  'https://masjidassunnah-admin.vercel.app/api/events/public',
  '/api/events',
);

export const EVENTS_CACHE_KEY = 'masjid.events.v1';
export const EVENTS_CACHE_TTL = 15 * 60 * 1000;

export const SETTINGS_STORAGE_KEY = 'masjid.settings.v2';
export const WIDGETS_STORAGE_KEY = 'masjid.widgets.v1';
export const HADITH_CACHE_KEY = 'masjid.hadith.v1';
export const EVENTS_SEEN_KEY = 'masjid.events.seen.v1';
export const PRAYER_CACHE_KEY = 'masjid.prayer.v2';
export const NOTIFICATION_IDS_KEY = 'masjid.notification.ids.v1';

/**
 * Daily hadith: a keyless, read-only API that returns one authentic
 * narration. The app pins one hadith per Sydney day so every open on the same
 * day shows the same text.
 */
export const HADITH_API_URL = endpoint(
  process.env.EXPO_PUBLIC_HADITH_API_URL,
  'https://randomhadith.com/api',
  '/api/hadith',
);

/** Qibla sits 21.4225°N, 39.8262°E — the Kaaba in Makkah. */
export const KAABA = { latitude: 21.4225, longitude: 39.8262 } as const;

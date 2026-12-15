import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { I18nManager, Platform } from 'react-native';
import { SETTINGS_STORAGE_KEY } from '@/constants/config';
import { isRtlLanguage, translate } from '@/constants/i18n';
import type {
  AppLanguage,
  AppSettings,
  OrientationMode,
  RefreshInterval,
  SilentScope,
  TextSizeMode,
  ThemeMode,
  WidgetPlacement,
} from '@/types';
import { WIDGETS_STORAGE_KEY } from '@/constants/config';

export const DEFAULT_SETTINGS: AppSettings = {
  firstName: '',
  lastName: '',
  installedAt: 0,
  onboarded: false,
  language: 'en',

  themeMode: 'system',
  orientation: 'auto',
  textSizeMode: 'auto',
  textSize: 15,
  widgetsEnabled: true,

  prayerReminders: false,
  iqamahReminders: false,
  shuruqReminders: false,
  hadithReminders: false,
  hadithReminderTime: '09:00',
  skipIqamahInMosque: false,
  eventReminders: false,

  offlinePrayerTimes: true,
  showSunrise: true,
  refreshMinutes: 1,

  silentInMosque: false,
  silentScope: 'masjid',
};

export const DEFAULT_WIDGETS: WidgetPlacement[] = [
  { id: 'widget-next-prayer', kind: 'next-prayer', columns: 2, rows: 2 },
  { id: 'widget-qibla', kind: 'qibla', columns: 1, rows: 2 },
  { id: 'widget-events', kind: 'events', columns: 1, rows: 2 },
];

type SettingsContextValue = {
  settings: AppSettings;
  ready: boolean;
  /** Number of days since the first launch. */
  daysInstalled: number;
  updateSettings: (patch: Partial<AppSettings>) => void;
  /** Time of the last completed write, for the "Saved" confirmation. */
  savedAt: number | null;
  /** A value is on screen but not written to the disk yet. */
  saving: boolean;
  t: (key: string) => string;
  widgets: WidgetPlacement[];
  setWidgets: (next: WidgetPlacement[]) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'light' || value === 'dark' || value === 'system';

const isOrientation = (value: unknown): value is OrientationMode =>
  value === 'auto' || value === 'portrait' || value === 'landscape';

const isTextSizeMode = (value: unknown): value is TextSizeMode =>
  value === 'tiny' || value === 'small' || value === 'auto' ||
  value === 'large' || value === 'super-large';

const normalizeHadithTime = (value: unknown): string =>
  typeof value === 'string' && /^([01]\\d|2[0-3]):[0-5]\\d$/.test(value)
    ? value
    : DEFAULT_SETTINGS.hadithReminderTime;

const LANGUAGES: AppLanguage[] = ['en', 'ar', 'ur', 'bn', 'zh'];

const isLanguage = (value: unknown): value is AppLanguage =>
  LANGUAGES.includes(value as AppLanguage);

const REFRESH_VALUES: RefreshInterval[] = [0, 1, 5, 30, 60, 300, 1440];

/**
 * Applies the reading direction of the chosen language. On the web the
 * document flips at once; on a device the flag is stored for the next start,
 * because a running native view tree cannot change direction in place.
 */
export function applyLanguageDirection(language: AppLanguage) {
  const rtl = isRtlLanguage(language);
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = rtl ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
    return;
  }
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
}

const toBool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const toText = (value: unknown): string =>
  typeof value === 'string' ? value.slice(0, 60) : '';

function normalizeSettings(value: unknown): AppSettings {
  if (!value || typeof value !== 'object') return DEFAULT_SETTINGS;
  const raw = value as Partial<AppSettings>;
  const refresh = REFRESH_VALUES.includes(raw.refreshMinutes as RefreshInterval)
    ? (raw.refreshMinutes as RefreshInterval)
    : DEFAULT_SETTINGS.refreshMinutes;
  const textSize =
    typeof raw.textSize === 'number' && Number.isFinite(raw.textSize)
      ? Math.min(72, Math.max(14, Math.round(raw.textSize)))
      : DEFAULT_SETTINGS.textSize;

  return {
    firstName: toText(raw.firstName),
    lastName: toText(raw.lastName),
    installedAt:
      typeof raw.installedAt === 'number' && raw.installedAt > 0
        ? raw.installedAt
        : 0,
    onboarded: toBool(raw.onboarded, DEFAULT_SETTINGS.onboarded),
    language: isLanguage(raw.language) ? raw.language : 'en',

    themeMode: isThemeMode(raw.themeMode) ? raw.themeMode : 'system',
    orientation: isOrientation(raw.orientation)
      ? raw.orientation
      : DEFAULT_SETTINGS.orientation,
    textSizeMode: (raw as { textSizeMode?: string }).textSizeMode === 'custom'
      ? 'auto'
      : isTextSizeMode(raw.textSizeMode)
        ? raw.textSizeMode
        : DEFAULT_SETTINGS.textSizeMode,
    textSize,
    widgetsEnabled: toBool(raw.widgetsEnabled, true),

    prayerReminders: toBool(raw.prayerReminders, false),
    iqamahReminders: toBool(raw.iqamahReminders, false),
    shuruqReminders: toBool(raw.shuruqReminders, false),
    hadithReminders: toBool(raw.hadithReminders, false),
    hadithReminderTime: normalizeHadithTime(raw.hadithReminderTime),
    skipIqamahInMosque: toBool(raw.skipIqamahInMosque, false),
    eventReminders: toBool(raw.eventReminders, false),

    offlinePrayerTimes: toBool(raw.offlinePrayerTimes, true),
    showSunrise: toBool(raw.showSunrise, DEFAULT_SETTINGS.showSunrise),
    refreshMinutes: refresh,

    silentInMosque: toBool(raw.silentInMosque, false),
    silentScope: raw.silentScope === 'all' ? 'all' : ('masjid' as SilentScope),
  };
}

function normalizeWidgets(value: unknown): WidgetPlacement[] | null {
  if (!Array.isArray(value)) return null;
  const rows = value.filter((entry): entry is WidgetPlacement => {
    if (!entry || typeof entry !== 'object') return false;
    const widget = entry as Partial<WidgetPlacement>;
    return typeof widget.id === 'string' && typeof widget.kind === 'string';
  });
  return rows.map((widget) => ({
    id: widget.id,
    kind: widget.kind,
    columns: widget.columns === 1 ? 1 : 2,
    rows: Math.min(5, Math.max(1, Math.round(widget.rows) || 2)),
  }));
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [widgets, setWidgetsState] = useState<WidgetPlacement[]>(DEFAULT_WIDGETS);
  const [ready, setReady] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
      AsyncStorage.getItem(WIDGETS_STORAGE_KEY),
    ])
      .then(([raw, rawWidgets]) => {
        if (!alive) return;
        let next = DEFAULT_SETTINGS;
        if (raw) {
          try {
            next = normalizeSettings(JSON.parse(raw));
          } catch {
            // A corrupt value should never block the app.
          }
        }
        if (!next.installedAt) next = { ...next, installedAt: Date.now() };
        applyLanguageDirection(next.language);
        setSettings(next);
        const storedWidgets = rawWidgets ? normalizeWidgets(JSON.parse(rawWidgets)) : null;
        if (storedWidgets) setWidgetsState(storedWidgets);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!alive) return;
        hydrated.current = true;
        setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  /**
   * The UI is the source of truth. Each change renders at once, and the disk
   * write follows on a short debounce so a burst of taps costs one write and
   * a slow disk never holds the switch back.
   */
  useEffect(() => {
    if (!hydrated.current || !ready) return;
    setSaving(true);
    const timer = setTimeout(() => {
      AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
        .catch(() => undefined)
        .finally(() => {
          setSaving(false);
          setSavedAt(Date.now());
        });
    }, 180);
    return () => clearTimeout(timer);
  }, [settings, ready]);

  useEffect(() => {
    if (!hydrated.current || !ready) return;
    if (settings.skipIqamahInMosque) {
      AsyncStorage.setItem('masjid.settings.v2', JSON.stringify(settings)).catch(() => undefined);
    }
  }, [settings, ready]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    if (patch.language) applyLanguageDirection(patch.language);
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const setWidgets = useCallback((next: WidgetPlacement[]) => {
    setWidgetsState(next);
    AsyncStorage.setItem(WIDGETS_STORAGE_KEY, JSON.stringify(next)).catch(
      () => undefined,
    );
  }, []);

  const daysInstalled = useMemo(() => {
    if (!settings.installedAt) return 1;
    const elapsed = Date.now() - settings.installedAt;
    return Math.max(1, Math.floor(elapsed / 86_400_000) + 1);
  }, [settings.installedAt]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      ready,
      daysInstalled,
      updateSettings,
      savedAt,
      saving,
      t: (key: string) => translate(settings.language, key),
      widgets,
      setWidgets,
    }),
    [settings, ready, daysInstalled, updateSettings, savedAt, saving, widgets, setWidgets],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return context;
}

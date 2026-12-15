export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerEntry = {
  key: PrayerKey;
  name: string;
  arabic: string;
  /** 24-hour "HH:mm" in the masjid's timezone. */
  time: string;
  /** 24-hour "HH:mm" in the masjid's timezone. Absent for sunrise. */
  iqamah?: string;
  isSunrise?: boolean;
  /** Friday: this row is the Jummah khutbah, not a Dhuhr jamaah. */
  isJummah?: boolean;
};

export type DayTimetable = {
  /** Local (Sydney) calendar day, `YYYY-MM-DD`. */
  dateKey: string;
  hijri: string | null;
  prayers: PrayerEntry[];
  jummah: { label: string; time: string; iqamah?: string } | null;
  /** True when this day came from the on-device cache. */
  fromCache: boolean;
};

export type MonthTimetable = {
  year: number;
  month: number;
  days: DayTimetable[];
  fetchedAt: number;
  stale: boolean;
};

export type NextPrayerPhase = 'athan' | 'iqamah';

export type NextPrayerInfo = {
  prayer: PrayerEntry;
  phase: NextPrayerPhase;
  target: Date;
  dateKey: string;
  isTomorrow: boolean;
  currentPrayer: PrayerEntry | null;
};

export type ThemeMode = 'light' | 'dark' | 'system';

export type AppLanguage = 'en' | 'ar' | 'ur' | 'bn' | 'zh';

export type OrientationMode = 'auto' | 'portrait' | 'landscape';

export type TextSizeMode = 'tiny' | 'small' | 'auto' | 'large' | 'super-large';

/** Minutes between prayer-time checks. 0 means "as soon as changes are found". */
export type RefreshInterval = 0 | 1 | 5 | 30 | 60 | 300 | 1440;

/** Silent in Mosque: one masjid or every masjid. */
export type SilentScope = 'masjid' | 'all';

export type AppSettings = {
  firstName: string;
  lastName: string;
  /** First launch timestamp, used for "using the app for N days". */
  installedAt: number;
  onboarded: boolean;
  language: AppLanguage;

  themeMode: ThemeMode;
  orientation: OrientationMode;
  textSizeMode: TextSizeMode;
  /** Body text size in points, 14–72. */
  textSize: number;
  widgetsEnabled: boolean;

  prayerReminders: boolean;
  iqamahReminders: boolean;
  shuruqReminders: boolean;
  hadithReminders: boolean;
  hadithReminderTime: string;
  skipIqamahInMosque: boolean;
  eventReminders: boolean;

  offlinePrayerTimes: boolean;
  showSunrise: boolean;
  refreshMinutes: RefreshInterval;

  silentInMosque: boolean;
  silentScope: SilentScope;
};

export type Hadith = {
  id: string;
  text: string;
  arabic: string | null;
  book: string;
  reference: string;
  grade: string | null;
  dateKey: string;
};

export type WidgetKind =
  | 'next-prayer'
  | 'prayer-times'
  | 'hadith'
  | 'events'
  | 'silent-mosque'
  | 'qibla';

export type WidgetSize = 'small' | 'medium' | 'large';

export type WidgetPlacement = {
  id: string;
  kind: WidgetKind;
  /** Column span on the 2-column board: 1 = half width, 2 = full width. */
  columns: 1 | 2;
  /** Height multiplier on a 92pt unit. */
  rows: number;
};

export type EventAudienceGroup =
  | 'brothers'
  | 'sisters'
  | 'youth'
  | 'children'
  | 'mixed';

export type EventAudienceFilter =
  | 'all'
  | 'brothers'
  | 'sisters'
  | 'youth-children';

export type EventCategory =
  | 'community'
  | 'youth'
  | 'brothers'
  | 'sisters'
  | 'children'
  | 'lecture'
  | 'class'
  | 'program'
  | 'jummah'
  | 'announcement';

export type EventOccurrence = {
  startKey: string;
  endKey: string | null;
  timeStart: string | null;
  timeEnd: string | null;
  afterPrayer: string | null;
  pattern: string | null;
  weekdays: string[] | null;
  display: string | null;
};

export type EventPerson = {
  name: string;
  role: string;
};

export type MasjidEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  coverImage: string | null;
  category: EventCategory;
  categoryLabel: string;
  audience: string[];
  /** Public filter group: brothers, sisters, youth & children, mixed. */
  audienceGroup: EventAudienceGroup;
  audienceLabel: string;
  audienceColor: string;
  audienceSoft: string;
  location: string | null;
  registerUrl: string | null;
  cost: string | null;
  persons: EventPerson[];
  dates: EventOccurrence[];
  nextDateKey: string;
  isRecurring: boolean;
  recurringLabel: string | null;
  displayDate: string;
  timeLabel: string | null;
};

export type EventsResult = {
  events: MasjidEvent[];
  fetchedAt: number;
  stale: boolean;
};

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';

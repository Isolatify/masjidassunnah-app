/**
 * Props travel from the app to the widget runtime as plain JSON. A widget may
 * not import anything, so every label is already translated and formatted.
 *
 * The shapes mirror the widgets demonstrated in the app: a deep green card
 * with an uppercase header over a gold mark, then the prayer, the countdown,
 * the next time. `dark` picks the palette, so a night home screen gets the
 * quieter ink instead of the daylight green.
 */

export type NextPrayerProps = {
  dark: boolean;
  label: string;
  /** Name of the prayer the countdown is heading to. */
  name: string;
  arabic: string;
  /** Athan time, e.g. "4:24 AM". */
  time: string;
  /** "Today" or "Tomorrow". */
  day: string;
  /** Live countdown to the athan, e.g. "02:14:09". */
  countdown: string;
  iqamah: string;
  iqamahLabel: string;
  hint: string;
  /** How far today has travelled to this prayer, 0 to 1. */
  progress: number;
};

export type PrayerTimesProps = {
  dark: boolean;
  label: string;
  dateLabel: string;
  rows: { name: string; athan: string; iqamah: string }[];
  /** Gold for the row being counted down to. */
  highlight?: string;
  athanLabel: string;
  iqamahLabel: string;
  footer: string;
};

export type HadithProps = {
  dark: boolean;
  label: string;
  text: string;
  source: string;
  arabic: string;
  hint: string;
};

export type EventsProps = {
  dark: boolean;
  label: string;
  items: { title: string; date: string; detail: string }[];
  footer: string;
};

export type QiblaProps = {
  dark: boolean;
  label: string;
  degrees: string;
  /** Numeric bearing, for the needle. */
  bearing: number;
  direction: string;
  distance: string;
  hint: string;
};

export type SilentProps = {
  dark: boolean;
  label: string;
  state: string;
  scope: string;
  hint: string;
  /** True while Silent in Mosque is on. */
  active: boolean;
};

/**
 * The card palette. Day: the brand green down to the ink that sits in the
 * corner. Night: the same ramp, quieter, so the tile rests on a dark screen.
 * Gold is the one constant, because it is the masjid's gold.
 */
/** The palette both themes share: every field is a plain colour string. */
export type Palette = {
  cardTop: string;
  cardBottom: string;
  gold: string;
  goldDeep: string;
  onCard: string;
  onCardMuted: string;
  onCardFaint: string;
  edge: string;
  rim: string;
  pillText: string;
};

export const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    cardTop: '#06713F',
    cardBottom: '#013A21',
    gold: '#E8C97A',
    goldDeep: '#C7A84B',
    onCard: '#FFFFFF',
    onCardMuted: 'rgba(255,255,255,0.72)',
    onCardFaint: 'rgba(255,255,255,0.34)',
    edge: 'rgba(199,168,75,0.42)',
    rim: 'rgba(255,255,255,0.16)',
    pillText: '#04351F',
  },
  dark: {
    cardTop: '#0F4D31',
    cardBottom: '#08291A',
    gold: '#E8C97A',
    goldDeep: '#C7A84B',
    onCard: '#F2F7F3',
    onCardMuted: 'rgba(226,238,230,0.66)',
    onCardFaint: 'rgba(226,238,230,0.30)',
    edge: 'rgba(199,168,75,0.34)',
    rim: 'rgba(255,255,255,0.10)',
    pillText: '#04231A',
  },
};

export const paletteFor = (dark: boolean | undefined): Palette =>
  dark ? PALETTES.dark : PALETTES.light;

/** The light palette, for the snapshot a freshly added widget shows first. */
export const DEFAULT_PALETTE = PALETTES.light;

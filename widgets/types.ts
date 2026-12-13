/**
 * Props travel from the app to the widget runtime as plain JSON. A widget may
 * not import anything, so every label is already translated and formatted.
 */
export type NextPrayerProps = {
  label: string;
  name: string;
  arabic: string;
  time: string;
  dateLabel: string;
  hint: string;
};

export type PrayerTimesProps = {
  label: string;
  dateLabel: string;
  rows: { name: string; athan: string; iqamah: string }[];
  footer: string;
};

export type HadithProps = {
  label: string;
  text: string;
  source: string;
};

export type EventsProps = {
  label: string;
  items: { title: string; date: string }[];
  footer: string;
};

export type QiblaProps = {
  label: string;
  degrees: string;
  direction: string;
  hint: string;
};

export type SilentProps = {
  label: string;
  state: string;
  hint: string;
};

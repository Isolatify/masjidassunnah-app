import {
  CalendarDays,
  Clock3,
  Compass,
  Quote,
  VolumeX,
  type LucideIcon,
} from 'lucide-react-native';
import type { WidgetKind } from '@/types';
import { EventsWidget } from './EventsWidget';
import { HadithWidget } from './HadithWidget';
import { NextPrayerWidget } from './NextPrayerWidget';
import { PrayerTimesWidget } from './PrayerTimesWidget';
import { QiblaWidget } from './QiblaWidget';
import { SilentMosqueWidget } from './SilentMosqueWidget';
import { WIDGET_ROW, type WidgetProps } from './WidgetFrame';

export type WidgetCatalogEntry = {
  kind: WidgetKind;
  label: string;
  labelKey: string;
  description: string;
  descriptionKey: string;
  icon: LucideIcon;
  defaultColumns: 1 | 2;
  defaultRows: number;
  /** Rows used in the horizontal preview strip. */
  previewRows: number;
};

export const WIDGET_CATALOG: WidgetCatalogEntry[] = [
  {
    kind: 'next-prayer',
    label: 'Next prayer',
    labelKey: 'widget.nextPrayer',
    description: 'Live countdown to the next athan or iqamah.',
    descriptionKey: 'widgets.desc.nextPrayer',
    icon: Clock3,
    defaultColumns: 2,
    defaultRows: 2,
    previewRows: 2,
  },
  {
    kind: 'prayer-times',
    label: 'Prayer times',
    labelKey: 'widget.prayerTimes',
    description: 'Today’s athan and iqamah list.',
    descriptionKey: 'widgets.desc.prayerTimes',
    icon: CalendarDays,
    defaultColumns: 1,
    defaultRows: 3,
    previewRows: 2,
  },
  {
    kind: 'hadith',
    label: 'Hadith of the day',
    labelKey: 'widget.hadith',
    description: 'One authentic narration, refreshed daily.',
    descriptionKey: 'widgets.desc.hadith',
    icon: Quote,
    defaultColumns: 1,
    defaultRows: 3,
    previewRows: 2,
  },
  {
    kind: 'events',
    label: 'Events',
    labelKey: 'widget.events',
    description: 'The next programmes the masjid publishes.',
    descriptionKey: 'widgets.desc.events',
    icon: CalendarDays,
    defaultColumns: 2,
    defaultRows: 3,
    previewRows: 2,
  },
  {
    kind: 'silent-mosque',
    label: 'Silent in Mosque',
    labelKey: 'widget.silent',
    description: 'Switch the masjid silence mode on or off.',
    descriptionKey: 'widgets.desc.silent',
    icon: VolumeX,
    defaultColumns: 1,
    defaultRows: 2,
    previewRows: 2,
  },
  {
    kind: 'qibla',
    label: 'Qibla',
    labelKey: 'widget.qibla',
    description: 'The Qibla bearing from the masjid.',
    descriptionKey: 'widgets.desc.qibla',
    icon: Compass,
    defaultColumns: 1,
    defaultRows: 3,
    previewRows: 2,
  },
];

export function widgetEntry(kind: WidgetKind): WidgetCatalogEntry {
  return WIDGET_CATALOG.find((entry) => entry.kind === kind) ?? WIDGET_CATALOG[0];
}

/** Renders one live widget. `columns` drives the compact typography. */
export function WidgetRenderer({
  kind,
  rows,
  columns,
}: {
  kind: WidgetKind;
  rows: number;
  columns: 1 | 2;
}) {
  const props: WidgetProps = {
    rows,
    compact: columns === 1,
    height: rows * WIDGET_ROW,
  };

  switch (kind) {
    case 'prayer-times':
      return <PrayerTimesWidget {...props} />;
    case 'hadith':
      return <HadithWidget {...props} />;
    case 'events':
      return <EventsWidget {...props} />;
    case 'silent-mosque':
      return <SilentMosqueWidget {...props} />;
    case 'qibla':
      return <QiblaWidget {...props} />;
    case 'next-prayer':
    default:
      return <NextPrayerWidget {...props} />;
  }
}

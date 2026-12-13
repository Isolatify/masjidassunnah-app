import {
  CloudSun,
  Moon,
  MoonStar,
  Sun,
  Sunrise,
  Sunset,
  type LucideIcon,
} from 'lucide-react-native';
import type { PrayerKey } from '@/types';

const ICONS: Record<PrayerKey, LucideIcon> = {
  fajr: MoonStar,
  sunrise: Sunrise,
  dhuhr: Sun,
  asr: CloudSun,
  maghrib: Sunset,
  isha: Moon,
};

type PrayerIconProps = {
  prayerKey: PrayerKey;
  size?: number;
  color: string;
};

export function PrayerIcon({ prayerKey, size = 18, color }: PrayerIconProps) {
  const Icon = ICONS[prayerKey] ?? Sun;
  return <Icon size={size} color={color} strokeWidth={1.8} />;
}

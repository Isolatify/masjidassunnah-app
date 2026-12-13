import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BookOpen,
  CalendarDays,
  HeartHandshake,
  MoonStar,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { EventCategory } from '@/types';

const CATEGORY_ICON = {
  community: Users,
  youth: Sparkles,
  brothers: Users,
  sisters: HeartHandshake,
  children: Sparkles,
  lecture: BookOpen,
  class: BookOpen,
  program: CalendarDays,
  jummah: MoonStar,
  announcement: CalendarDays,
} as const;

type EventImageProps = {
  uri: string | null;
  height: number;
  category: EventCategory;
  title: string;
};

/**
 * Real event photography from the masjid feed. When an event has no image the
 * app uses a branded panel rather than a stock photograph.
 */
export function EventImage({ uri, height, category, title }: EventImageProps) {
  const { colors, isDark } = useAppTheme();
  const [failed, setFailed] = useState(false);

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        style={{ width: '100%', height, backgroundColor: colors.surfaceMuted }}
        contentFit="cover"
        transition={220}
        onError={() => setFailed(true)}
        accessibilityLabel={title}
      />
    );
  }

  const Icon = CATEGORY_ICON[category] ?? CalendarDays;

  return (
    <LinearGradient
      colors={
        isDark
          ? ['#0D3A24', '#06190F']
          : [colors.primary, colors.primaryStrong]
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: '100%', height }}
    >
      <View style={styles.placeholder}>
        <Icon size={30} color="rgba(255,255,255,0.55)" strokeWidth={1.4} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

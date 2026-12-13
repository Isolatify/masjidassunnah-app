import { useRouter } from 'expo-router';
import {
  CalendarDays,
  Clock3,
  LayoutGrid,
  MapPin,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { StringKey } from '@/constants/i18n';
import { AppText } from '../ui/AppText';
import { PressableScale } from '../ui/PressableScale';

type Shortcut = {
  labelKey: StringKey;
  captionKey: string;
  icon: LucideIcon;
  href: '/prayer' | '/events' | '/about' | '/widgets';
};

const SHORTCUTS: Shortcut[] = [
  { labelKey: 'quick.timetable', captionKey: 'home.quickWeek', icon: Clock3, href: '/prayer' },
  { labelKey: 'quick.events', captionKey: 'home.quickEvents', icon: CalendarDays, href: '/events' },
  { labelKey: 'quick.visit', captionKey: 'home.quickMasjid', icon: MapPin, href: '/about' },
  { labelKey: 'quick.widgets', captionKey: 'home.quickWidgets', icon: LayoutGrid, href: '/widgets' },
];

export function QuickAccess() {
  const { colors } = useAppTheme();
  const { t, settings } = useSettings();
  const router = useRouter();
  const shortcuts = settings.widgetsEnabled
    ? SHORTCUTS
    : SHORTCUTS.filter((shortcut) => shortcut.href !== '/widgets');

  return (
    <View style={styles.row}>
      {shortcuts.map(({ labelKey, captionKey, icon: Icon, href }) => (
        <PressableScale
          key={labelKey}
          onPress={() => router.push(href)}
          scaleTo={0.96}
          accessibilityRole="button"
          accessibilityLabel={`${t(labelKey)}, ${t(captionKey)}`}
          style={[
            styles.tile,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
            <Icon size={18} color={colors.primary} strokeWidth={1.8} />
          </View>
          <View style={styles.textBlock}>
            <AppText variant="smallMedium" numberOfLines={1}>
              {t(labelKey)}
            </AppText>
            <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
              {t(captionKey)}
            </AppText>
          </View>
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tile: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 148,
    minHeight: 100,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md + 1,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pressed: { opacity: 0.72 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: { gap: 1 },
});

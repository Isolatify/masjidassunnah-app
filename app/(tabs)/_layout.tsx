import { Tabs } from 'expo-router';
import { CalendarDays, Clock3, Home, Settings } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, type ColorValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '@/components/ui/Glass';
import {
  TAB_BAR_HEIGHT,
  TAB_BAR_MARGIN,
  TAB_BAR_MIN_INSET,
} from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { glassTokens } from '@/theme/glass';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * The floating Liquid Glass tab bar on every platform. Content scrolls behind
 * it edge-to-edge, and each page keeps a clear band above it (see `Screen`).
 */
export default function TabsLayout() {
  const { colors, isDark } = useAppTheme();
  const { t } = useSettings();
  const insets = useSafeAreaInsets();
  const tokens = glassTokens[isDark ? 'dark' : 'light'];

  const icon = (Icon: typeof Home) =>
    function TabIcon({
      color,
      focused,
    }: {
      color: ColorValue;
      focused: boolean;
      size?: number;
    }) {
      const tint = typeof color === 'string' ? color : colors.tabInactive;
      return <AnimatedTabIcon Icon={Icon} tint={tint} focused={focused} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // A soft shift between tabs instead of a hard cut.
        animation: 'shift',
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarActiveBackgroundColor: isDark
          ? 'rgba(95, 199, 154, 0.17)'
          : 'rgba(2, 104, 57, 0.11)',
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
        tabBarIconStyle: styles.icon,
        tabBarBackground: () => (
          <Glass radius={30} variant="strong" style={StyleSheet.absoluteFill} />
        ),
        tabBarStyle: [
          styles.bar,
          {
            bottom: Math.max(insets.bottom, TAB_BAR_MIN_INSET) + TAB_BAR_MARGIN,
            shadowColor: tokens.shadow,
          },
        ],
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tab.home'), tabBarIcon: icon(Home) }}
      />
      <Tabs.Screen
        name="prayer"
        options={{ title: t('tab.prayer'), tabBarIcon: icon(Clock3) }}
      />
      <Tabs.Screen
        name="events"
        options={{ title: t('tab.events'), tabBarIcon: icon(CalendarDays) }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t('tab.settings'), tabBarIcon: icon(Settings) }}
      />
    </Tabs>
  );
}

/** A small spring on the icon of the tab you land on. */
function AnimatedTabIcon({
  Icon,
  tint,
  focused,
}: {
  Icon: typeof Home;
  tint: string;
  focused: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = 1;
      return;
    }
    scale.value = focused
      ? withSpring(1.14, { damping: 11, stiffness: 260 })
      : withSpring(1, { damping: 14, stiffness: 220 });
  }, [focused, reduceMotion, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={style}>
      <Icon size={21} color={tint} strokeWidth={focused ? 2.3 : 1.8} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: TAB_BAR_HEIGHT,
    borderRadius: 30,
    borderTopWidth: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 7,
    paddingTop: 6,
    paddingBottom: 6,
    shadowOpacity: 0,
    elevation: 0,
    maxWidth: 520,
    alignSelf: 'center',
  },
  item: {
    height: 58,
    borderRadius: 22,
    marginHorizontal: 2,
  },
  icon: { marginTop: 2 },
  label: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 0,
    marginBottom: 0,
  },
});

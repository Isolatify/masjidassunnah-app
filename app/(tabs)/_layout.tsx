import { Tabs } from 'expo-router';
import { CalendarDays, Clock3, Home, Settings } from 'lucide-react-native';
import { useEffect } from 'react';
import { Platform, StyleSheet, type ColorValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '@/components/ui/Glass';
import { radius } from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { glassTokens } from '@/theme/glass';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * iOS keeps the floating Liquid Glass capsule. Android uses the platform
 * convention: an opaque navigation bar that sits flush on the bottom edge and
 * extends behind the gesture area.
 */
export default function TabsLayout() {
  const { colors, isDark } = useAppTheme();
  const { t } = useSettings();
  const insets = useSafeAreaInsets();
  const tokens = glassTokens[isDark ? 'dark' : 'light'];
  const android = Platform.OS === 'android';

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
        tabBarActiveBackgroundColor: android
          ? isDark
            ? 'rgba(95, 199, 154, 0.16)'
            : 'rgba(2, 104, 57, 0.10)'
          : isDark
            ? 'rgba(95, 199, 154, 0.17)'
            : 'rgba(2, 104, 57, 0.11)',
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: android ? styles.itemAndroid : styles.item,
        tabBarIconStyle: styles.icon,
        tabBarBackground: () =>
          android ? (
            <Glass radius={0} variant="strong" style={StyleSheet.absoluteFill} />
          ) : (
            <Glass radius={30} variant="strong" style={StyleSheet.absoluteFill} />
          ),
        tabBarStyle: android
          ? [
              styles.barAndroid,
              {
                height: 62 + insets.bottom,
                paddingBottom: Math.max(insets.bottom, 8),
                backgroundColor: isDark ? '#0C1812' : '#FBFCFA',
                borderTopColor: colors.border,
                shadowColor: tokens.shadow,
              },
            ]
          : [
              styles.bar,
              {
                bottom: Math.max(insets.bottom, 10) + 6,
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
    height: 72,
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
  barAndroid: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 4,
    paddingTop: 6,
    elevation: 0,
    shadowOpacity: 0,
  },
  item: {
    height: 58,
    borderRadius: 22,
    marginHorizontal: 2,
  },
  itemAndroid: {
    height: 52,
    borderRadius: 16,
    marginHorizontal: 2,
  },
  icon: { marginTop: 2 },
  label: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 0,
    marginBottom: 2,
  },
});

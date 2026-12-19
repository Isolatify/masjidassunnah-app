import { Tabs } from 'expo-router';
import { CalendarDays, Clock3, Home, Settings } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View, type ColorValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass } from '@/components/ui/Glass';
import { AppText } from '@/components/ui/AppText';
import {
  TAB_BAR_HEIGHT,
  TAB_BAR_MARGIN,
  TAB_BAR_MIN_INSET,
} from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

const ICONS = {
  index: Home,
  prayer: Clock3,
  events: CalendarDays,
  settings: Settings,
} as const;

type TabName = keyof typeof ICONS;

type TabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: {
    navigate: (name: string) => void;
    emit: (event: { type: string; target: string; canPreventDefault?: boolean }) => {
      defaultPrevented?: boolean;
    };
  };
  descriptors: Record<
    string,
    { options: { title?: string; tabBarLabel?: string } }
  >;
};

/**
 * The floating Liquid Glass tab bar.
 *
 * `tabBarStyle` on the default bar could not give this layout: the default
 * container is a full-width bar whose items stretch across it, so insetting it
 * and rounding it left the icons misaligned and the active tint painted as a
 * hard rectangle. Drawing the bar ourselves fixes the geometry: one Glass pill
 * centred above the home indicator, four equal items, and a soft pill behind
 * the tab you are on.
 */
function GlassTabBar({
  state,
  navigation,
  descriptors,
}: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const bottom = Math.max(insets.bottom, TAB_BAR_MIN_INSET) + TAB_BAR_MARGIN;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.host, { bottom }]}
    >
      <Glass radius={TAB_BAR_HEIGHT / 2} variant="strong" style={styles.bar}>
        <View style={styles.row}>
          {state.routes.map((route, i) => {
            const focused = state.index === i;
            const options = descriptors[route.key]?.options ?? {};
            const label = String(options.title ?? options.tabBarLabel ?? route.name);
            const Icon = ICONS[route.name as TabName] ?? Home;
            const tint = focused ? colors.tabActive : colors.tabInactive;
            return (
              <TabItem
                key={route.key}
                label={label}
                tint={tint}
                focused={focused}
                // The pill behind the active tab, tinted like the brand.
                activeColor={
                  focused
                    ? colors.primarySoft
                    : 'transparent'
                }
                onPress={() => {
                  const event = navigation.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    navigation.navigate(route.name);
                  }
                }}
              >
                <Icon
                  size={21}
                  color={tint as ColorValue}
                  strokeWidth={focused ? 2.3 : 1.8}
                />
              </TabItem>
            );
          })}
        </View>
      </Glass>
    </View>
  );
}

function TabItem({
  children,
  label,
  tint,
  focused,
  activeColor,
  onPress,
}: {
  children: React.ReactNode;
  label: string;
  tint: string;
  focused: boolean;
  activeColor: string;
  onPress: () => void;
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

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.item, { backgroundColor: activeColor }]}
    >
      <Animated.View style={[styles.icon, iconStyle]}>{children}</Animated.View>
      <AppText
        variant="caption"
        color={tint}
        style={styles.label}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export default function TabsLayout() {
  const { t } = useSettings();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
      }}
      tabBar={(props) => <GlassTabBar {...(props as unknown as TabBarProps)} />}
    >
      <Tabs.Screen name="index" options={{ title: t('tab.home') }} />
      <Tabs.Screen name="prayer" options={{ title: t('tab.prayer') }} />
      <Tabs.Screen name="events" options={{ title: t('tab.events') }} />
      <Tabs.Screen name="settings" options={{ title: t('tab.settings') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    maxWidth: 440,
    height: TAB_BAR_HEIGHT,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 4,
  },
  item: {
    flex: 1,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  icon: { alignItems: 'center', justifyContent: 'center' },
  label: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 13,
  },
});

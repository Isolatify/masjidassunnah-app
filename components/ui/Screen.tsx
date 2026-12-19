import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gutter, tabBarClearance } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: object;
  /** Extra bottom room for screens with a sticky footer. */
  bottomSpace?: number;
  horizontalPadding?: number;
};

/**
 * The shell every page sits in: a scroll view that clears the status bar, the
 * floating tab bar, and the home indicator.
 *
 * Pull-to-refresh is the platform's own `RefreshControl`, not a hand-rolled
 * gesture. The custom one fought the scroll view for the gesture, could not
 * follow a fling, and put a floating pill over the header; the native control
 * behaves like every other app on the phone.
 */
export function Screen({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentStyle,
  bottomSpace = 0,
  horizontalPadding = gutter,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const paddingTop = insets.top + 10;
  // A clear band under the last card so every page ends above the floating
  // tab bar on every phone (gesture bar or three-button nav). This is applied
  // after `contentStyle`, so a screen that sets its own paddingBottom still
  // cannot crowd the bar.
  const paddingBottom = tabBarClearance(insets.bottom, bottomSpace);

  if (!scroll) {
    return (
      <View
        style={[
          styles.flex,
          {
            backgroundColor: colors.background,
            paddingTop,
            paddingBottom,
            paddingHorizontal: horizontalPadding,
          },
        ]}
      >
        <View style={styles.maxWidth}>{children}</View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        {
          paddingTop,
          paddingHorizontal: horizontalPadding,
          maxWidth: 620,
          width: '100%',
          alignSelf: 'center',
        },
        contentStyle,
        // Last, so no screen can pull its content under the floating bar.
        { paddingBottom },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
            progressViewOffset={paddingTop}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  maxWidth: { width: '100%', maxWidth: 620, alignSelf: 'center', flex: 1 },
});

import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Glass } from '../ui/Glass';

/** One grid row of a widget, in points. */
export const WIDGET_ROW = 92;
/** Gap between widgets on the board. */
export const WIDGET_GAP = 12;

export type WidgetProps = {
  /** Height multiplier: the frame is `rows * WIDGET_ROW` points tall. */
  rows: number;
  /** True when the widget spans one column of the two-column board. */
  compact: boolean;
  /** Lowest usable font size helper, for very short frames. */
  height: number;
};

type WidgetFrameProps = {
  title: string;
  icon: LucideIcon;
  height: number;
  compact?: boolean;
  variant?: 'subtle' | 'regular' | 'strong' | 'green';
  forceDark?: boolean;
  right?: React.ReactNode;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/**
 * The shared shell of every widget: a Liquid Glass tile with a small icon
 * header, clipped content and a fixed height so the board stays a grid.
 */
export function WidgetFrame({
  title,
  icon: Icon,
  height,
  compact = false,
  variant = 'regular',
  forceDark = false,
  right,
  children,
  style,
  accessibilityLabel,
}: WidgetFrameProps) {
  const { colors } = useAppTheme();
  const tint = forceDark ? '#FFFFFF' : colors.textMuted;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[{ height }, style]}
    >
      <Glass
        radius={26}
        variant={variant}
        forceDark={forceDark}
        style={styles.frame}
      >
        <View
          style={[
            styles.inner,
            { padding: compact ? spacing.md : spacing.base },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerTitle}>
              <Icon size={12} color={colors.gold} strokeWidth={2.2} />
              <AppText
                variant="label"
                color={tint}
                numberOfLines={1}
                style={styles.title}
              >
                {title}
              </AppText>
            </View>
            {right}
          </View>
          <View style={styles.body}>{children}</View>
        </View>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  inner: { flex: 1, gap: 6, overflow: 'hidden' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  title: { fontSize: 9.5, lineHeight: 13, letterSpacing: 1.1 },
  body: { flex: 1, overflow: 'hidden' },
});

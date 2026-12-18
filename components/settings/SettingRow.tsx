import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';

type SettingRowProps = {
  icon?: LucideIcon;
  /** Tint of the leading glyph. Defaults to the brand green. */
  iconTint?: string;
  /** Background of the leading tile. Defaults to a soft tint of the icon. */
  iconBackground?: string;
  title: string;
  description?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  value?: string;
  /** Force the chevron, even when a switch sits on the right. */
  chevron?: boolean;
  accessibilityHint?: string;
  /** Extra content under the row, inside the same tap target. */
  children?: React.ReactNode;
  /**
   * Put the icon and label on the first line and the control (passed as
   * `children`) on the next, full width: for a control that needs room, such
   * as a segmented switch or a stepper.
   */
  stacked?: boolean;
};

/**
 * One Settings row in the One UI manner: a tinted icon tile, a bold label,
 * an optional caption and one trailing control.
 */
export function SettingRow({
  icon: Icon,
  iconTint,
  iconBackground,
  title,
  description,
  right,
  onPress,
  value,
  chevron,
  accessibilityHint,
  children,
  stacked = false,
}: SettingRowProps) {
  const { colors } = useAppTheme();
  const tint = iconTint ?? colors.primary;

  if (stacked) {
    return (
      <View style={styles.stackedRow}>
        <View style={styles.stackedHead}>
          {Icon ? (
            <View
              style={[
                styles.iconTile,
                { backgroundColor: iconBackground ?? colors.primarySoft },
              ]}
            >
              <Icon size={18} color={tint} strokeWidth={1.9} />
            </View>
          ) : null}
          <View style={styles.textBlock}>
            <AppText variant="bodyMedium">{title}</AppText>
            {description ? (
              <AppText variant="caption" color={colors.textMuted} style={styles.description}>
                {description}
              </AppText>
            ) : null}
          </View>
          {value ? (
            <AppText variant="small" color={colors.textMuted} numberOfLines={1}>
              {value}
            </AppText>
          ) : null}
        </View>
        {children}
      </View>
    );
  }

  const content = (
    <>
      {Icon ? (
        <View
          style={[
            styles.iconTile,
            { backgroundColor: iconBackground ?? colors.primarySoft },
          ]}
        >
          <Icon size={18} color={tint} strokeWidth={1.9} />
        </View>
      ) : null}
      <View style={styles.textBlock}>
        <AppText variant="bodyMedium">{title}</AppText>
        {description ? (
          <AppText
            variant="caption"
            color={colors.textMuted}
            style={styles.description}
          >
            {description}
          </AppText>
        ) : null}
        {children}
      </View>
      {value ? (
        <AppText
          variant="small"
          color={colors.textMuted}
          numberOfLines={1}
          style={styles.value}
        >
          {value}
        </AppText>
      ) : null}
      {right}
      {(onPress && !right) || chevron ? (
        <ChevronRight size={17} color={colors.textMuted} strokeWidth={1.8} />
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      android_ripple={{ color: colors.surfaceMuted }}
      style={({ pressed }) => [
        styles.row,
        pressed ? { backgroundColor: colors.surfaceMuted } : null,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stackedRow: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md + 2,
    gap: spacing.xs,
  },
  stackedHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: { flex: 1, gap: 2 },
  description: { lineHeight: 16 },
  value: { maxWidth: 132, textAlign: 'right' },
});

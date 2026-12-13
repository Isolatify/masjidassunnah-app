import { ArrowRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';

type SectionHeaderProps = {
  title: string;
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: { marginTop?: number; marginBottom?: number };
};

export function SectionHeader({
  title,
  eyebrow,
  actionLabel,
  onAction,
  style,
}: SectionHeaderProps) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.row, style]}>
      <View style={styles.titleBlock}>
        {eyebrow ? (
          <AppText variant="label" color={colors.primary} style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="heading">{title}</AppText>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={10}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <AppText variant="smallMedium" color={colors.primary}>
            {actionLabel}
          </AppText>
          <ArrowRight size={14} color={colors.primary} strokeWidth={2.2} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  titleBlock: { flexShrink: 1 },
  eyebrow: { marginBottom: 4 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingBottom: 3,
  },
  pressed: { opacity: 0.6 },
});

import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import { Button } from './Button';
import { Reveal } from './Reveal';

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
};

export function EmptyState({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          paddingVertical: compact ? spacing['2xl'] : spacing['3xl'],
        },
      ]}
    >
      <Reveal delay={40} offset={12} style={styles.inner}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <Icon size={24} color={colors.primary} strokeWidth={1.7} />
        </View>
        <AppText variant="subheading" style={styles.title}>
          {title}
        </AppText>
        <AppText variant="small" color={colors.textMuted} style={styles.message}>
          {message}
        </AppText>
        {actionLabel && onAction ? (
          <Button
            label={actionLabel}
            onPress={onAction}
            variant="secondary"
            style={styles.action}
          />
        ) : null}
      </Reveal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderStyle: 'dashed',
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: { textAlign: 'center' },
  inner: { alignItems: 'center', gap: spacing.sm, width: '100%' },
  message: { textAlign: 'center', maxWidth: 280 },
  action: { marginTop: spacing.md, minHeight: 44, paddingHorizontal: spacing.lg },
});

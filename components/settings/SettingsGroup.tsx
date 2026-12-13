import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';

type SettingsGroupProps = {
  title: string;
  children: ReactNode;
  footnote?: string;
  /** Lighter header for a group that follows another in the same section. */
  compact?: boolean;
};

/**
 * A One UI settings group: a large bold header, a rounded container and
 * hairlines that start after the icon column.
 */
export function SettingsGroup({
  title,
  children,
  footnote,
  compact = false,
}: SettingsGroupProps) {
  const { colors } = useAppTheme();
  const rows = Children.toArray(children);

  return (
    <View style={styles.group}>
      <AppText
        variant={compact ? 'subheading' : 'heading'}
        color={colors.text}
        numberOfLines={2}
        style={styles.groupTitle}
      >
        {title}
      </AppText>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {rows.map((row, index) => (
          <Fragment key={index}>
            {row}
            {index < rows.length - 1 ? (
              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />
            ) : null}
          </Fragment>
        ))}
      </View>
      {footnote ? (
        <AppText variant="caption" color={colors.textMuted} style={styles.footnote}>
          {footnote}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginBottom: spacing.xl + 4 },
  groupTitle: {
    marginLeft: spacing.xs,
    marginBottom: spacing.md,
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing['4xl'] + spacing.base,
  },
  footnote: {
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
    marginRight: spacing.xs,
    lineHeight: 16,
  },
});

import { StyleSheet, View } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** The colour code of the category this chip filters. */
  accent?: { color: string; soft: string };
};

export function Chip({ label, selected = false, onPress, accent }: ChipProps) {
  const { colors } = useAppTheme();
  const activeColor = accent?.color ?? colors.primary;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={4}
      scaleTo={0.95}
      style={[
        styles.base,
        {
          borderColor: selected ? activeColor : 'transparent',
          backgroundColor: selected ? activeColor : 'transparent',
        },
      ]}
    >
      {!selected ? (
        <Glass
          radius={radius.pill}
          variant="strong"
          style={[StyleSheet.absoluteFill, styles.noShadow]}
        />
      ) : null}
      <View style={styles.labelLayer}>
        <AppText
          variant="smallMedium"
          color={selected ? '#FFFFFF' : colors.textSecondary}
          style={styles.label}
        >
          {label}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 38,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  noShadow: { shadowOpacity: 0, elevation: 0 },
  labelLayer: { position: 'relative', zIndex: 1 },
  label: { fontSize: 12.5, lineHeight: 18 },
});

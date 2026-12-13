import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';

type Option<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors, isDark } = useAppTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: colors.surfaceMuted }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const Icon = option.icon;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={option.label}
            style={({ pressed }) => [
              styles.option,
              selected
                ? [
                    styles.selected,
                    {
                      backgroundColor: colors.surface,
                      shadowColor: colors.shadow,
                      shadowOpacity: isDark ? 0 : 0.08,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 2 },
                      elevation: isDark ? 0 : 1,
                    },
                  ]
                : null,
              pressed ? styles.pressed : null,
            ]}
          >
            {Icon ? (
              <Icon
                size={15}
                color={selected ? colors.primary : colors.textMuted}
                strokeWidth={2}
              />
            ) : null}
            <AppText
              variant="smallMedium"
              color={selected ? colors.primary : colors.textSecondary}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.pill,
    gap: 2,
  },
  option: {
    flex: 1,
    minHeight: 38,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
  },
  selected: {
    shadowColor: '#06140F',
  },
  pressed: { opacity: 0.7 },
});

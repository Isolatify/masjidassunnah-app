import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { cardShadow } from '@/theme/shadows';

type CardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  elevated?: boolean;
  tone?: 'surface' | 'muted' | 'primarySoft' | 'goldSoft';
};

export function Card({
  children,
  style,
  padded = true,
  elevated = false,
  tone = 'surface',
}: CardProps) {
  const { colors, isDark } = useAppTheme();
  const background =
    tone === 'muted'
      ? colors.surfaceMuted
      : tone === 'primarySoft'
        ? colors.primarySoft
        : tone === 'goldSoft'
          ? colors.goldSoft
          : colors.surface;

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: background,
          borderColor: colors.border,
          padding: padded ? spacing.base : 0,
        },
        elevated ? cardShadow(isDark) : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});

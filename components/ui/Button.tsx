import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, spacing } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from './AppText';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'soft';
  icon?: LucideIcon;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A glass-and-metal button that compresses and springs back on press. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled,
  loading,
  style,
}: ButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;
  const textColor =
    variant === 'primary' ? '#FFFFFF' : colors.primary;

  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
      scaleTo={0.965}
      style={[
        styles.base,
        {
          borderColor:
            variant === 'secondary' ? 'transparent' : 'rgba(255,255,255,0.18)',
          shadowColor: colors.shadow,
        },
        variant === 'primary' ? styles.primaryShadow : styles.noShadow,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient
          colors={['#0B7A45', '#01522D']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : variant === 'secondary' ? (
        <Glass
          radius={radius.pill}
          variant="strong"
          style={[StyleSheet.absoluteFill, styles.noShadow]}
        />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.primarySoft },
          ]}
        />
      )}

      {variant === 'primary' ? (
        <View pointerEvents="none" style={styles.rim} />
      ) : null}

      {loading ? (
        <View style={styles.content}>
          <ActivityIndicator size="small" color={textColor} />
        </View>
      ) : (
        <View style={styles.content}>
          {Icon ? <Icon size={17} color={textColor} strokeWidth={2} /> : null}
          <AppText variant="button" color={textColor}>
            {label}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    position: 'relative',
    zIndex: 1,
  },
  rim: {
    position: 'absolute',
    top: 0,
    left: '12%',
    right: '12%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  primaryShadow: {
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  noShadow: { shadowOpacity: 0, elevation: 0 },
  disabled: { opacity: 0.45 },
});

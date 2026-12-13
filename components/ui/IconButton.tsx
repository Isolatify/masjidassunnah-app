import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { radius } from '@/constants/spacing';
import { useAppTheme } from '@/providers/ThemeProvider';
import { Glass } from './Glass';
import { PressableScale } from './PressableScale';

type IconButtonProps = {
  icon: LucideIcon;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  iconSize?: number;
  tone?: 'surface' | 'ghost' | 'dark';
};

export function IconButton({
  icon: Icon,
  onPress,
  accessibilityLabel,
  size = 42,
  iconSize = 19,
  tone = 'surface',
}: IconButtonProps) {
  const { colors } = useAppTheme();
  const iconColor = tone === 'dark' ? '#FFFFFF' : colors.textSecondary;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      scaleTo={0.9}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: radius.pill,
          borderColor: tone === 'dark' ? 'rgba(255,255,255,0.28)' : 'transparent',
          backgroundColor:
            tone === 'dark' ? 'rgba(14,28,21,0.34)' : 'transparent',
        },
      ]}
    >
      {tone === 'surface' ? (
        <Glass
          radius={radius.pill}
          variant="strong"
          style={[StyleSheet.absoluteFill, styles.noShadow]}
        />
      ) : tone === 'dark' ? (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.darkGlass]}
        />
      ) : null}
      <View style={styles.iconLayer}>
        <Icon size={iconSize} color={iconColor} strokeWidth={1.9} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  noShadow: { shadowOpacity: 0, elevation: 0 },
  darkGlass: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  iconLayer: { position: 'relative', zIndex: 1 },
});

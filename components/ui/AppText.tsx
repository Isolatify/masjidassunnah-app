import { useMemo } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { type as typeScale } from '@/constants/typography';
import { isRtlLanguage } from '@/constants/i18n';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

export type TextVariant = keyof typeof typeScale;

type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: string;
};

/**
 * One text component for the whole app: every string uses a token from the
 * type scale, and the Text Size setting scales that token.
 */
export function AppText({
  variant = 'body',
  color,
  style,
  ...rest
}: AppTextProps) {
  const { colors, textScale } = useAppTheme();
  const { settings } = useSettings();

  const scaled = useMemo<TextStyle>(() => {
    const base = typeScale[variant];
    if (textScale === 1) return base;
    return {
      ...base,
      fontSize: Math.round(base.fontSize * textScale),
      lineHeight: Math.round(base.lineHeight * textScale),
    };
  }, [variant, textScale]);

  return (
    <Text
      {...rest}
      style={[
        scaled,
        { color: color ?? colors.text },
        isRtlLanguage(settings.language)
          ? { writingDirection: 'rtl', textAlign: 'left' }
          : null,
        style,
      ]}
    />
  );
}

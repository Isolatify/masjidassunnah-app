import { Compass } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { PRAYER_CONFIG } from '@/constants/config';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { cardinalDirection, distanceToKaaba, qiblaBearing } from '@/utils/qibla';
import { AppText } from '../ui/AppText';
import { WIDGET_ROW, WidgetFrame, type WidgetProps } from './WidgetFrame';

const DIAL = 100;

/** The Qibla bearing from the masjid, drawn as a small compass rose. */
export function QiblaWidget({ rows, compact }: WidgetProps) {
  const { colors, isDark } = useAppTheme();
  const { t } = useSettings();
  const { latitude, longitude } = PRAYER_CONFIG.location;
  const bearing = qiblaBearing(latitude, longitude);
  const distance = distanceToKaaba(latitude, longitude);
  const height = rows * WIDGET_ROW;
  const size = Math.max(40, Math.min(height - 62, compact ? 54 : 84));

  const dial = (
    <Svg width={size} height={size} viewBox={`0 0 ${DIAL} ${DIAL}`}>
      <Circle
        cx={DIAL / 2}
        cy={DIAL / 2}
        r={46}
        stroke={colors.borderStrong}
        strokeWidth={1}
        fill={isDark ? 'rgba(255,255,255,0.03)' : 'rgba(2,104,57,0.04)'}
      />
      {[0, 90, 180, 270].map((angle) => {
        const radians = ((angle - 90) * Math.PI) / 180;
        return (
          <Line
            key={angle}
            x1={50 + Math.cos(radians) * 39}
            y1={50 + Math.sin(radians) * 39}
            x2={50 + Math.cos(radians) * 44}
            y2={50 + Math.sin(radians) * 44}
            stroke={colors.textMuted}
            strokeWidth={angle === 0 ? 2 : 1}
          />
        );
      })}
      <G transform={`rotate(${bearing} 50 50)`}>
        <Path
          d="M50 12 L56 48 L50 43 L44 48 Z"
          fill={colors.primary}
        />
        <Path d="M50 88 L53 58 L50 61 L47 58 Z" fill={colors.borderStrong} />
      </G>
      <Circle cx={50} cy={50} r={3.4} fill={colors.gold} />
    </Svg>
  );

  return (
    <WidgetFrame title={t('widget.qibla')} icon={Compass} height={height} compact={compact}>
      <View
        style={[
          styles.body,
          rows >= 3 ? styles.bodyColumn : styles.bodyRow,
        ]}
      >
        {dial}
        <View style={rows >= 3 ? styles.readoutCenter : styles.readout}>
          <AppText
            numberOfLines={1}
            style={[
              styles.degrees,
              { fontSize: compact ? 19 : 23, lineHeight: compact ? 24 : 28 },
            ]}
          >
            {Math.round(bearing)}°
          </AppText>
          <AppText
            variant="caption"
            color={colors.textMuted}
            numberOfLines={1}
          >
            {cardinalDirection(bearing)} · {distance.toLocaleString()} km
          </AppText>
        </View>
      </View>
    </WidgetFrame>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  bodyRow: { flexDirection: 'row' },
  bodyColumn: { flexDirection: 'column' },
  readout: { alignItems: 'flex-start', gap: 0, flexShrink: 1 },
  readoutCenter: { alignItems: 'center', gap: 0 },
  degrees: {
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
});

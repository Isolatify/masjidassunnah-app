import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Compass,
  Info,
  LocateFixed,
  MapPin,
  MoveHorizontal,
} from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Glass } from '@/components/ui/Glass';
import { IconButton } from '@/components/ui/IconButton';
import { PRAYER_CONFIG } from '@/constants/config';
import { radius, spacing } from '@/constants/spacing';
import {
  cardinalDirection,
  distanceToKaaba,
  normalizeDegrees,
  qiblaBearing,
} from '@/utils/qibla';

const GOLD = '#E8C97A';

type Status = 'loading' | 'ready' | 'denied';

/**
 * Qibla finder. The dial turns with the phone the same way the Google Qibla
 * Finder does: north follows the sensor, the Kaaba marker sits on the rim at
 * the qibla bearing, and the gold pointer at the top shows where the phone
 * faces. When the two line up, the phone faces Makkah.
 */
export default function QiblaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const dial = Math.min(
    340,
    Math.max(230, Math.min(width - 56, height * 0.44)),
  );
  const center = dial / 2;

  const [status, setStatus] = useState<Status>('loading');
  const [coordinates, setCoordinates] = useState<{
    latitude: number;
    longitude: number;
    label: string;
    fromMasjid: boolean;
  }>({
    latitude: PRAYER_CONFIG.location.latitude,
    longitude: PRAYER_CONFIG.location.longitude,
    label: `${PRAYER_CONFIG.location.city}, ${PRAYER_CONFIG.location.region}`,
    fromMasjid: true,
  });
  const [heading, setHeading] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState(0);
  const [compassError, setCompassError] = useState(false);
  const headingSub = useRef<Location.LocationSubscription | null>(null);

  // The dial angle follows the heading without jumping at 0°/360°.
  const rotation = useSharedValue(0);
  const unwrapped = useRef(0);

  useEffect(() => {
    if (heading === null) return;
    const desired = -heading;
    const delta = ((desired - (unwrapped.current % 360) + 540) % 360) - 180;
    unwrapped.current += delta;
    rotation.value = withTiming(unwrapped.current, {
      duration: 240,
      easing: Easing.out(Easing.cubic),
    });
  }, [heading, rotation]);

  const stopCompass = () => {
    headingSub.current?.remove();
    headingSub.current = null;
  };

  const startCompass = async () => {
    if (Platform.OS === 'web') {
      setCompassError(true);
      return;
    }
    try {
      stopCompass();
      const sub = await Location.watchHeadingAsync((value) => {
        const next =
          value.trueHeading >= 0 ? value.trueHeading : value.magHeading;
        if (typeof next === 'number' && Number.isFinite(next)) {
          setHeading(next);
          setCompassError(false);
        }
        if (typeof value.accuracy === 'number') {
          setAccuracy(value.accuracy);
        }
      });
      headingSub.current = sub;
    } catch {
      setCompassError(true);
    }
  };

  const locate = async () => {
    setStatus('loading');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setStatus('denied');
        setHeading(null);
        return;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoordinates({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        label: 'Your location',
        fromMasjid: false,
      });
      await startCompass();
      setStatus('ready');
    } catch {
      setStatus('denied');
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      const existing = await Location.getForegroundPermissionsAsync().catch(
        () => null,
      );
      if (!alive) return;
      if (existing?.status === 'granted' || existing?.canAskAgain !== false) {
        await locate();
      } else {
        setStatus('denied');
      }
    })();
    return () => {
      alive = false;
      stopCompass();
    };
    // Runs once when the Qibla screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bearing = qiblaBearing(coordinates.latitude, coordinates.longitude);
  const distance = distanceToKaaba(coordinates.latitude, coordinates.longitude);
  const hasSensor = heading !== null && !compassError;
  const offset = hasSensor
    ? ((bearing - (heading ?? 0) + 540) % 360) - 180
    : 0;
  const aligned = hasSensor && Math.abs(offset) <= 5;
  const needsCalibration = hasSensor && accuracy < 2;
  const turn = Math.abs(Math.round(offset));

  const dialStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View style={styles.flex}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#084A2C', '#022B18', '#011A0F']}
        start={{ x: 0.15, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <IconButton
          icon={ArrowLeft}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
          tone="dark"
        />
        <View style={styles.headerText}>
          <AppText variant="label" color="rgba(255,255,255,0.55)">
            Direction to Makkah
          </AppText>
          <AppText style={styles.title}>Qibla</AppText>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        <View style={[styles.compassWrap, { width: dial, height: dial }]}>
          {/* Fixed index: the direction the phone is pointing. */}
          <View pointerEvents="none" style={styles.indexWrap}>
            <Svg width={22} height={16}>
              <Path d="M11 16 L1 0 L21 0 Z" fill={GOLD} />
            </Svg>
          </View>

          <Animated.View style={[styles.dialLayer, dialStyle]}>
            <Svg width={dial} height={dial}>
              <Circle
                cx={center}
                cy={center}
                r={center - 2}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth={1}
                fill="rgba(255,255,255,0.03)"
              />
              <Circle
                cx={center}
                cy={center}
                r={center - 26}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={1}
                fill="none"
              />

              {Array.from({ length: 72 }).map((_, index) => {
                const angle = index * 5;
                const major = angle % 30 === 0;
                const radians = ((angle - 90) * Math.PI) / 180;
                const outer = center - 8;
                const inner = center - (major ? 24 : 16);
                return (
                  <Line
                    key={angle}
                    x1={center + Math.cos(radians) * inner}
                    y1={center + Math.sin(radians) * inner}
                    x2={center + Math.cos(radians) * outer}
                    y2={center + Math.sin(radians) * outer}
                    stroke={
                      major
                        ? 'rgba(255,255,255,0.55)'
                        : 'rgba(255,255,255,0.16)'
                    }
                    strokeWidth={major ? 1.6 : 1}
                  />
                );
              })}

              {['N', 'E', 'S', 'W'].map((label, index) => {
                const radians = ((index * 90 - 90) * Math.PI) / 180;
                const markerRadius = center - 44;
                return (
                  <SvgText
                    key={label}
                    x={center + Math.cos(radians) * markerRadius}
                    y={center + Math.sin(radians) * markerRadius + 5}
                    fontSize={label === 'N' ? 16 : 13}
                    fontWeight="600"
                    fill={label === 'N' ? GOLD : 'rgba(255,255,255,0.66)'}
                    textAnchor="middle"
                    fontFamily="Poppins_600SemiBold"
                  >
                    {label}
                  </SvgText>
                );
              })}

              {/* The qibla arm: needle and Kaaba marker at the bearing. */}
              <G transform={`rotate(${bearing} ${center} ${center})`}>
                <Line
                  x1={center}
                  y1={center}
                  x2={center}
                  y2={center - 56}
                  stroke="rgba(232,201,122,0.45)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                <Line
                  x1={center}
                  y1={center - 56}
                  x2={center}
                  y2={center - 78}
                  stroke={GOLD}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <Path
                  d={`M ${center - 7} ${center - 76} L ${center} ${center - 90} L ${center + 7} ${center - 76} Z`}
                  fill={GOLD}
                />
                <Rect
                  x={center - 16}
                  y={12}
                  width={32}
                  height={32}
                  rx={4}
                  fill="#0E1211"
                  stroke={GOLD}
                  strokeWidth={1.2}
                />
                <Rect
                  x={center - 16}
                  y={22}
                  width={32}
                  height={4}
                  fill="#C7A84B"
                />
                <Rect
                  x={center + 5}
                  y={30}
                  width={7}
                  height={12}
                  rx={1}
                  fill="#C7A84B"
                />
              </G>

              <Circle
                cx={center}
                cy={center}
                r={4}
                fill={GOLD}
                stroke="rgba(0,0,0,0.25)"
              />
            </Svg>
          </Animated.View>

          <View pointerEvents="none" style={styles.centerCap}>
            <Compass size={16} color="#042A18" strokeWidth={2.2} />
          </View>
        </View>

        <View style={styles.readout}>
          <AppText style={[styles.degrees, aligned ? { color: GOLD } : null]}>
            {Math.round(bearing)}°
          </AppText>
          <AppText variant="small" color="rgba(255,255,255,0.62)">
            {cardinalDirection(bearing)} from true north ·{' '}
            {distance.toLocaleString()} km to Makkah
          </AppText>
        </View>

        {aligned ? (
          <View style={styles.alignPill}>
            <AppText variant="smallMedium" color="#042A18">
              You are facing the Qibla
            </AppText>
          </View>
        ) : hasSensor ? (
          <View style={styles.turnRow}>
            <MoveHorizontal size={14} color={GOLD} strokeWidth={2} />
            <AppText variant="small" color="rgba(255,255,255,0.82)">
              Turn {turn}° {offset > 0 ? 'right' : 'left'} until the Kaaba meets
              the gold marker
            </AppText>
          </View>
        ) : (
          <AppText
            variant="small"
            color="rgba(255,255,255,0.72)"
            style={styles.instruction}
          >
            {compassError
              ? `Compass unavailable. Face ${Math.round(bearing)}° from true north.`
              : 'Hold your phone flat and turn slowly.'}
          </AppText>
        )}

        {needsCalibration && !aligned ? (
          <View style={styles.calibration}>
            <Info size={13} color={GOLD} strokeWidth={1.9} />
            <AppText variant="caption" color="rgba(255,255,255,0.62)">
              Move your phone in a figure-8 to calibrate the compass.
            </AppText>
          </View>
        ) : null}
      </View>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 14) + spacing.base },
        ]}
      >
        <Glass radius={26} variant="strong" forceDark style={styles.infoCard}>
          <View style={styles.infoRow}>
            {status === 'loading' ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : status === 'denied' ? (
              <Info size={17} color={GOLD} strokeWidth={1.9} />
            ) : (
              <MapPin size={17} color={GOLD} strokeWidth={1.9} />
            )}
            <View style={styles.infoText}>
              <AppText variant="smallMedium" color="#FFFFFF">
                {status === 'loading'
                  ? 'Finding your location'
                  : status === 'denied'
                    ? 'Location is off'
                    : coordinates.label}
              </AppText>
              <AppText variant="caption" color="rgba(255,255,255,0.58)">
                {status === 'denied'
                  ? `Using the masjid in ${PRAYER_CONFIG.location.city}. Allow location for your own direction.`
                  : coordinates.fromMasjid
                    ? 'Using the masjid location'
                    : 'Using your current position'}
              </AppText>
            </View>
            {status === 'denied' ? (
              <Button
                label="Allow"
                onPress={locate}
                icon={LocateFixed}
                variant="secondary"
                style={styles.allowButton}
              />
            ) : null}
          </View>
        </Glass>
        <View style={styles.attribution}>
          <Compass size={12} color="rgba(255,255,255,0.45)" strokeWidth={1.8} />
          <AppText variant="caption" color="rgba(255,255,255,0.45)">
            Qibla direction calculated from your coordinates
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#011A0F' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
  },
  headerText: { flex: 1, gap: 1 },
  headerSpacer: { width: 42, height: 42 },
  title: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.5,
    color: '#FFFFFF',
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  compassWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexWrap: {
    position: 'absolute',
    top: -14,
    alignItems: 'center',
    zIndex: 3,
  },
  dialLayer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerCap: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GOLD,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.28)',
    zIndex: 2,
  },
  readout: { alignItems: 'center', gap: 2, marginTop: spacing.md },
  degrees: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: -1.6,
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  instruction: {
    textAlign: 'center',
    maxWidth: 286,
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  alignPill: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: GOLD,
  },
  turnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: spacing.md,
    maxWidth: 300,
  },
  calibration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
    maxWidth: 300,
  },
  footer: {
    paddingHorizontal: spacing.base,
    gap: spacing.md,
  },
  infoCard: { paddingHorizontal: spacing.base, paddingVertical: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  infoText: { flex: 1, gap: 2 },
  allowButton: { minHeight: 38, paddingHorizontal: spacing.base },
  attribution: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});

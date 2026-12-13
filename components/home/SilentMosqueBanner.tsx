import { LinearGradient } from 'expo-linear-gradient';
import { BellOff, MapPin, Volume2, VolumeX } from 'lucide-react-native';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { radius, spacing } from '@/constants/spacing';
import { PRAYER_CONFIG } from '@/constants/config';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';

/**
 * Shown on Home when Silent in Mosque is on and the phone is inside the
 * selected radius. Android can be sent to its silent settings; iOS has already
 * been asked with a notification.
 */
export function SilentMosqueBanner({
  inside,
  distance,
  nearbyName,
  checking,
  locationDenied,
}: {
  inside: boolean;
  distance: number | null;
  nearbyName: string | null;
  checking: boolean;
  locationDenied: boolean;
}) {
  const { colors } = useAppTheme();
  const { settings } = useSettings();

  if (!settings.silentInMosque) return null;
  if (locationDenied) {
    return (
      <View style={[styles.note, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}>
        <BellOff size={15} color={colors.textMuted} strokeWidth={1.9} />
        <AppText variant="caption" color={colors.textMuted} style={styles.noteText}>
          Silent in Mosque needs location. Allow it in your phone settings.
        </AppText>
      </View>
    );
  }
  if (!inside) return null;

  const openSoundSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent('android.settings.SOUND_SETTINGS').catch(() =>
        Linking.openSettings().catch(() => undefined),
      );
      return;
    }
    Linking.openSettings().catch(() => undefined);
  };

  return (
    <LinearGradient
      colors={['#0B7A45', '#01462A']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.banner}
    >
      <View style={styles.iconWrap}>
        <VolumeX size={17} color="#042A18" strokeWidth={2.1} />
      </View>
      <View style={styles.text}>
        <AppText variant="smallMedium" color="#FFFFFF">
          Silent mode · {nearbyName ?? PRAYER_CONFIG.location.name}
        </AppText>
        <AppText variant="caption" color="rgba(255,255,255,0.72)">
          {Platform.OS === 'ios'
            ? 'Please silence your phone for prayer.'
            : 'You are inside the masjid — tap to silence your phone.'}
          {distance != null ? ` · ${distance} m` : ''}
        </AppText>
      </View>
      <Pressable
        onPress={openSoundSettings}
        accessibilityRole="button"
        accessibilityLabel="Open sound settings"
        style={({ pressed }) => [styles.action, pressed ? { opacity: 0.7 } : null]}
      >
        <Volume2 size={14} color="#042A18" strokeWidth={2.2} />
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    marginBottom: spacing.base,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E8C97A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 1 },
  action: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginBottom: spacing.base,
  },
  noteText: { flex: 1, lineHeight: 16 },
});

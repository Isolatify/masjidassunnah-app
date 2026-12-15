import { Building2, Info, MapPin, Users, VolumeX } from 'lucide-react-native';
import * as Location from 'expo-location';
import { Alert, Linking, Platform, StyleSheet, Switch, View } from 'react-native';
import { PermissionCard } from '@/components/settings/PermissionCard';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { radius, spacing } from '@/constants/spacing';
import { usePermissions } from '@/hooks/usePermissions';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { silentMode } from '@/modules/silent-mode';

/** Master switch, scope and the platform facts for Silent in Mosque. */
export default function SilentMosqueSettingsScreen() {
  const { colors } = useAppTheme();
  const { settings, updateSettings, t } = useSettings();
  const permissions = usePermissions();
  const ios = Platform.OS === 'ios';

  return (
    <SubScreen title={t('ss.title')}>
      <Reveal>
        <SettingsGroup title={t('ss.title')}>
          <SettingRow
            icon={VolumeX}
            iconTint={colors.gold}
            iconBackground={colors.goldSoft}
            title={t('ss.title')}
            description={ios ? t('ss.iosDesc') : t('ss.androidDesc')}
            right={
              <Switch
                value={settings.silentInMosque}
                onValueChange={async (silentInMosque) => {
                  if (!silentInMosque) {
                    updateSettings({ silentInMosque: false });
                    return;
                  }
                  if (Platform.OS === 'android' && !silentMode.hasPolicyAccess()) {
                    Alert.alert(t('ss.dndTitle'), t('ss.dndBody'), [
                      { text: t('sn.notNow'), style: 'cancel' },
                      { text: t('ss.dndAction'), onPress: () => silentMode.requestPolicyAccess() },
                    ]);
                    return;
                  }
                  if (Platform.OS === 'android') {
                    const foreground = await Location.requestForegroundPermissionsAsync();
                    if (!foreground.granted) return;
                    const background = await Location.getBackgroundPermissionsAsync();
                    if (!background.granted) {
                      Alert.alert(t('ss.backgroundTitle'), t('ss.backgroundBody'), [
                        { text: t('sn.notNow'), style: 'cancel' },
                        {
                          text: t('ss.backgroundAction'),
                          onPress: async () => {
                            const result = await Location.requestBackgroundPermissionsAsync().catch(() => null);
                            if (result?.granted) updateSettings({ silentInMosque: true });
                            else Alert.alert(t('ss.backgroundTitle'), t('ss.backgroundDenied'));
                          },
                        },
                      ]);
                      return;
                    }
                  }
                  updateSettings({ silentInMosque: true });
                }}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('ss.a11y')}
              />
            }
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={70}>
        <View
          style={[
            styles.scopeWrap,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: settings.silentInMosque ? 1 : 0.55,
            },
          ]}
        >
          <AppText variant="caption" color={colors.textMuted} style={styles.scopeTitle}>
            {t('ss.where')}
          </AppText>
          <SettingRow
            icon={Building2}
            title={t('ss.one')}
            description={t('ss.oneDesc')}
            onPress={
              settings.silentInMosque
                ? () => updateSettings({ silentScope: 'masjid' })
                : undefined
            }
            right={<Radio selected={settings.silentScope === 'masjid'} />}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={Users}
            title={t('ss.all')}
            description={t('ss.allDesc')}
            onPress={
              settings.silentInMosque
                ? () => updateSettings({ silentScope: 'all' })
                : undefined
            }
            right={<Radio selected={settings.silentScope === 'all'} />}
          />
        </View>
      </Reveal>

      <Reveal delay={140}>
        <PermissionCard
          icon={MapPin}
          title={t('ss.location')}
          description={t('ss.locationDesc')}
          state={permissions.location}
          busy={permissions.busy === 'location'}
          onAllow={permissions.requestLocation}
          onOpenSettings={permissions.openSettings}
        />
      </Reveal>

      <Reveal delay={200}>
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Info size={16} color={colors.gold} strokeWidth={1.9} />
          <AppText variant="caption" color={colors.textSecondary} style={styles.infoText}>
            {ios ? t('ss.iosInfo') : t('ss.androidInfo')}
          {!ios && !silentMode.hasPolicyAccess() ? ` ${t('ss.dndRequired')}` : ''}
          </AppText>
        </View>
      </Reveal>
    </SubScreen>
  );
}

function Radio({ selected }: { selected: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.radio,
        { borderColor: selected ? colors.primary : colors.borderStrong },
      ]}
    >
      {selected ? (
        <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scopeWrap: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  scopeTitle: {
    marginLeft: spacing.base,
    marginTop: spacing.base,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: spacing['4xl'] + spacing.base },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 11, height: 11, borderRadius: 6 },
  infoCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.base,
    marginTop: spacing.lg,
  },
  infoText: { flex: 1, lineHeight: 17 },
});

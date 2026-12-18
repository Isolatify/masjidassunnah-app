import { useRouter } from 'expo-router';
import { Compass, MapPin, RefreshCw, Sunrise, WifiOff } from 'lucide-react-native';
import { useState } from 'react';
import { Switch } from 'react-native';
import { OptionSheet } from '@/components/settings/OptionSheet';
import { PermissionCard } from '@/components/settings/PermissionCard';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { usePermissions } from '@/hooks/usePermissions';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { RefreshInterval } from '@/types';

const REFRESH_VALUES: RefreshInterval[] = [0, 1, 5, 30, 60, 300, 1440];

/** Prayer display options, the refresh interval and the location permission. */
export default function PrayerSettingsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { settings, updateSettings, t } = useSettings();
  const permissions = usePermissions();
  const [refreshSheet, setRefreshSheet] = useState(false);

  const refreshOptions = REFRESH_VALUES.map((value) => ({
    value,
    label: t(`sq.refresh.${value}`),
    hint: value === 0 ? t('sq.changeHint') : undefined,
  }));

  return (
    <SubScreen title={t('sq.title')}>
      <Reveal>
        <SettingsGroup title={t('sq.timetable')}>
          <SettingRow
            icon={Compass}
            title={t('sq.openQibla')}
            description={t('sq.openQiblaDesc')}
            onPress={() => router.push('/qibla')}
          />
          <SettingRow
            icon={WifiOff}
            title={t('sq.showOffline')}
            description={t('sq.showOfflineDesc')}
            right={
              <Switch
                value={settings.offlinePrayerTimes}
                onValueChange={(offlinePrayerTimes) =>
                  updateSettings({ offlinePrayerTimes })
                }
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('sq.showOffline')}
              />
            }
          />
          <SettingRow
            icon={Sunrise}
            title={t('sq.showSunrise')}
            description={t('sq.showSunriseDesc')}
            right={
              <Switch
                value={settings.showSunrise}
                onValueChange={(showSunrise) => updateSettings({ showSunrise })}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('sq.showSunrise')}
              />
            }
          />
          <SettingRow
            icon={RefreshCw}
            title={t('sq.autoRefresh')}
            description={t('sq.autoRefreshDesc')}
            value={t(`sq.short.${settings.refreshMinutes}`)}
            onPress={() => setRefreshSheet(true)}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={80}>
        <PermissionCard
          icon={MapPin}
          title={t('sq.location')}
          description={t('sq.locationDesc')}
          state={permissions.location}
          busy={permissions.busy === 'location'}
          onAllow={permissions.requestLocation}
          onOpenSettings={permissions.openSettings}
        />
      </Reveal>

      <OptionSheet<RefreshInterval>
        visible={refreshSheet}
        title={t('sq.autoRefresh')}
        options={refreshOptions}
        value={settings.refreshMinutes}
        onSelect={(refreshMinutes) => updateSettings({ refreshMinutes })}
        onClose={() => setRefreshSheet(false)}
      />
    </SubScreen>
  );
}



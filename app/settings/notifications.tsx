import { useState } from 'react';
import { Alert, Linking, Switch } from 'react-native';
import {
  BellRing,
  BookOpen,
  CalendarPlus,
  Sunrise,
  Timer,
} from 'lucide-react-native';
import { OptionSheet } from '@/components/settings/OptionSheet';
import { PermissionCard } from '@/components/settings/PermissionCard';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { usePermissions } from '@/hooks/usePermissions';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import {
  ensureNotificationPermission,
  notificationsSupported,
  syncNotifications,
} from '@/services/notificationService';
import type { AppSettings } from '@/types';

type ReminderKey =
  | 'prayerReminders'
  | 'iqamahReminders'
  | 'shuruqReminders'
  | 'hadithReminders'
  | 'eventReminders';

const HADITH_TIMES = ['06:00', '07:00', '08:00', '09:00', '12:00', '18:00'];
const timeLabel = (time: string) => {
  const [hour, minute] = time.split(':').map(Number);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${suffix}`;
};

export default function NotificationSettingsScreen() {
  const { colors } = useAppTheme();
  const { settings, updateSettings, t } = useSettings();
  const permissions = usePermissions();
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const handleReminder = (key: ReminderKey, value: boolean) => {
    updateSettings({ [key]: value });
    if (!value || !notificationsSupported) {
      if (!value) syncNotifications({ ...settings, [key]: false }).catch(() => undefined);
      return;
    }
    (async () => {
      const granted = await ensureNotificationPermission().catch(() => false);
      permissions.refresh().catch(() => undefined);
      if (!granted) {
        updateSettings({ [key]: false });
        Alert.alert(t('sn.offTitle'), t('sn.offBody'), [
          { text: t('sn.notNow'), style: 'cancel' },
          { text: t('sn.openSettings'), onPress: () => Linking.openSettings().catch(() => undefined) },
        ]);
        return;
      }
      syncNotifications({ ...settings, [key]: true } as AppSettings).catch(() => undefined);
    })();
  };

  const toggle = (key: ReminderKey, label: string) => (
    <Switch
      value={settings[key]}
      onValueChange={(value) => handleReminder(key, value)}
      trackColor={{ false: colors.borderStrong, true: colors.primary }}
      thumbColor="#FFFFFF"
      ios_backgroundColor={colors.borderStrong}
      accessibilityLabel={label}
    />
  );

  const timeOptions = HADITH_TIMES.map((value) => ({
    value,
    label: timeLabel(value),
  }));

  return (
    <SubScreen title={t('sn.title')}>
      <Reveal>
        <PermissionCard
          icon={BellRing}
          title={t('sn.perm')}
          description={notificationsSupported ? t('sn.permLocal') : t('sn.permWeb')}
          state={permissions.notifications}
          busy={permissions.busy === 'notifications'}
          onAllow={permissions.requestNotifications}
          onOpenSettings={permissions.openSettings}
        />
      </Reveal>

      <Reveal delay={120}>
        <SettingsGroup
          title={t('sn.reminders')}
          footnote={notificationsSupported ? t('sn.footnote') : t('sn.footnoteWeb')}
        >
          <SettingRow icon={BellRing} title={t('sn.athan')} description={t('sn.athanDesc')} right={toggle('prayerReminders', t('sn.athan'))} />
          <SettingRow icon={Timer} title={t('sn.iqama')} description={t('sn.iqamaDesc')} right={toggle('iqamahReminders', t('sn.iqama'))} />
          <SettingRow
            icon={Timer}
            title={t('sn.skipIqamah')}
            description={t('sn.skipIqamahDesc')}
            right={
              <Switch
                value={settings.skipIqamahInMosque}
                onValueChange={(skipIqamahInMosque) => {
                  updateSettings({ skipIqamahInMosque });
                  syncNotifications({ ...settings, skipIqamahInMosque }).catch(() => undefined);
                }}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('sn.skipIqamah')}
              />
            }
          />
          <SettingRow icon={Sunrise} title={t('sn.shuruq')} description={t('sn.shuruqDesc')} right={toggle('shuruqReminders', t('sn.shuruq'))} />
          <SettingRow icon={BookOpen} title={t('sn.hadith')} description={t('sn.hadithDesc')} right={toggle('hadithReminders', t('sn.hadith'))} />
          {settings.hadithReminders ? (
            <SettingRow
              icon={BookOpen}
              title={t('sn.hadithTime')}
              description={timeLabel(settings.hadithReminderTime)}
              onPress={() => setTimePickerOpen(true)}
            />
          ) : null}
          <SettingRow icon={CalendarPlus} title={t('sn.event')} description={t('sn.eventDesc')} right={toggle('eventReminders', t('sn.event'))} />
        </SettingsGroup>
      </Reveal>

      <OptionSheet
        visible={timePickerOpen}
        title={t('sn.hadithTime')}
        options={timeOptions}
        value={settings.hadithReminderTime}
        onSelect={(hadithReminderTime) => {
          updateSettings({ hadithReminderTime });
          setTimePickerOpen(false);
          syncNotifications({ ...settings, hadithReminderTime }).catch(() => undefined);
        }}
        onClose={() => setTimePickerOpen(false)}
      />
    </SubScreen>
  );
}

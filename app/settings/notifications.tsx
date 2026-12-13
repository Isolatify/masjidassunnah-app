import * as Notifications from 'expo-notifications';
import {
  BellRing,
  BookOpen,
  CalendarPlus,
  Radio,
  Send,
  Sunrise,
  Timer,
} from 'lucide-react-native';
import { Alert, Linking, Switch } from 'react-native';
import { PermissionCard } from '@/components/settings/PermissionCard';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { Reveal } from '@/components/ui/Reveal';
import { SubScreen } from '@/components/ui/SubScreen';
import { spacing } from '@/constants/spacing';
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
  | 'eventReminders'
  | 'liveReminders';

/** The six reminders, each with a real switch and a real permission. */
export default function NotificationSettingsScreen() {
  const { colors } = useAppTheme();
  const { settings, updateSettings, t } = useSettings();
  const permissions = usePermissions();

  /**
   * The switch moves first; the disk write and the scheduling follow. If the
   * system refuses the permission, that one switch goes back and says why.
   */
  const handleReminder = (key: ReminderKey, value: boolean) => {
    updateSettings({ [key]: value });

    if (!value || !notificationsSupported) {
      if (!value) {
        syncNotifications({ ...settings, [key]: value }).catch(() => undefined);
      }
      return;
    }

    (async () => {
      const granted = await ensureNotificationPermission().catch(() => false);
      permissions.refresh().catch(() => undefined);
      if (!granted) {
        updateSettings({ [key]: false });
        Alert.alert(
          t('sn.offTitle'),
          t('sn.offBody'),
          [
            { text: t('sn.notNow'), style: 'cancel' },
            {
              text: t('sn.openSettings'),
              onPress: () => {
                Linking.openSettings().catch(() => undefined);
              },
            },
          ],
        );
        return;
      }
      syncNotifications({
        ...settings,
        [key]: true,
      } as AppSettings).catch(() => undefined);
    })();
  };

  /** Proves the notification path on the phone in one tap. */
  const sendTest = async () => {
    if (!notificationsSupported) {
      Alert.alert(t('sn.phoneOnly'), t('sn.phoneOnlyBody'));
      return;
    }
    const granted = await ensureNotificationPermission().catch(() => false);
    permissions.refresh().catch(() => undefined);
    if (!granted) {
      Alert.alert(t('sn.offTitle'), t('sn.allowFirst'), [
        { text: t('sn.notNow'), style: 'cancel' },
        { text: t('sn.openSettings'), onPress: () => permissions.openSettings() },
      ]);
      return;
    }
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Masjid As-Sunnah',
          body: t('sn.testBody'),
        },
        trigger: null,
      });
      Alert.alert(t('sn.testSentTitle'), t('sn.testSentBody'));
    } catch {
      Alert.alert(t('sn.testFailTitle'), t('sn.testFailBody'));
    }
  };

  const toggle = (key: ReminderKey, accessibilityLabel: string) => (
    <Switch
      value={settings[key]}
      onValueChange={(value) => handleReminder(key, value)}
      trackColor={{ false: colors.borderStrong, true: colors.primary }}
      thumbColor="#FFFFFF"
      ios_backgroundColor={colors.borderStrong}
      accessibilityLabel={accessibilityLabel}
    />
  );

  return (
    <SubScreen title={t('sn.title')}>
      <Reveal>
        <PermissionCard
          icon={BellRing}
          title={t('sn.perm')}
          description={
            notificationsSupported ? t('sn.permLocal') : t('sn.permWeb')
          }
          state={permissions.notifications}
          busy={permissions.busy === 'notifications'}
          onAllow={permissions.requestNotifications}
          onOpenSettings={permissions.openSettings}
        />
      </Reveal>

      <Reveal delay={60}>
        <SettingsGroup title={t('sn.check')}>
          <SettingRow
            icon={Send}
            title={t('sn.sendTest')}
            description={t('sn.sendTestDesc')}
            onPress={sendTest}
          />
        </SettingsGroup>
      </Reveal>

      <Reveal delay={120}>
        <SettingsGroup
          title={t('sn.reminders')}
          footnote={
            notificationsSupported ? t('sn.footnote') : t('sn.footnoteWeb')
          }
        >
          <SettingRow
            icon={BellRing}
            title={t('sn.athan')}
            description={t('sn.athanDesc')}
            right={toggle('prayerReminders', t('sn.athan'))}
          />
          <SettingRow
            icon={Timer}
            title={t('sn.iqama')}
            description={t('sn.iqamaDesc')}
            right={toggle('iqamahReminders', t('sn.iqama'))}
          />
          <SettingRow
            icon={Sunrise}
            title={t('sn.shuruq')}
            description={t('sn.shuruqDesc')}
            right={toggle('shuruqReminders', t('sn.shuruq'))}
          />
          <SettingRow
            icon={BookOpen}
            title={t('sn.hadith')}
            description={t('sn.hadithDesc')}
            right={toggle('hadithReminders', t('sn.hadith'))}
          />
          <SettingRow
            icon={CalendarPlus}
            title={t('sn.event')}
            description={t('sn.eventDesc')}
            right={toggle('eventReminders', t('sn.event'))}
          />
          <SettingRow
            icon={Radio}
            title={t('sn.live')}
            description={t('sn.liveDesc')}
            right={toggle('liveReminders', t('sn.live'))}
          />
        </SettingsGroup>
      </Reveal>
    </SubScreen>
  );
}



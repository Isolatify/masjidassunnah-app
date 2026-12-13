import { Volume2, VolumeX } from 'lucide-react-native';
import { Platform, StyleSheet, Switch, View } from 'react-native';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';
import { WIDGET_ROW, WidgetFrame, type WidgetProps } from './WidgetFrame';

/** "Silent in Mosque" at a glance, with a working switch. */
export function SilentMosqueWidget({ rows, compact }: WidgetProps) {
  const { colors } = useAppTheme();
  const { settings, updateSettings, t } = useSettings();
  const height = rows * WIDGET_ROW;
  const active = settings.silentInMosque;
  const scope =
    settings.silentScope === 'all' ? 'All masajid' : 'Masjid As-Sunnah';

  return (
    <WidgetFrame
      title={t('widget.silent')}
      icon={VolumeX}
      height={height}
      compact={compact}
      variant={active ? 'green' : 'regular'}
      right={
        <View
          style={[
            styles.pill,
            {
              backgroundColor: active ? colors.primary : colors.surfaceMuted,
            },
          ]}
        >
          <AppText
            variant="caption"
            color={active ? colors.onPrimary : colors.textMuted}
            style={styles.pillText}
          >
            {active ? 'On' : 'Off'}
          </AppText>
        </View>
      }
    >
      <View style={styles.body}>
        <AppText
          variant={rows >= 2 ? 'smallMedium' : 'caption'}
          numberOfLines={2}
          style={styles.state}
        >
          {active ? 'Your phone goes quiet at the masjid' : 'Phone stays loud'}
        </AppText>
        {rows >= 3 ? (
          <AppText
            variant="caption"
            color={colors.textMuted}
            numberOfLines={2}
          >
            {scope} ·{' '}
            {Platform.OS === 'android'
              ? 'mutes automatically'
              : 'asks you to silence'}
          </AppText>
        ) : null}
        <View style={styles.switchRow}>
          <Volume2 size={14} color={colors.textMuted} strokeWidth={2} />
          <Switch
            value={active}
            onValueChange={(value) => updateSettings({ silentInMosque: value })}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={colors.borderStrong}
            accessibilityLabel="Silent in Mosque"
            style={styles.switch}
          />
        </View>
      </View>
    </WidgetFrame>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'space-between', gap: 2 },
  state: { letterSpacing: -0.2 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  switch: { transform: [{ scale: 0.72 }] },
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  pillText: { fontSize: 9, lineHeight: 12, letterSpacing: 0.4 },
});

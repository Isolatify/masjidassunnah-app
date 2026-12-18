import * as ScreenOrientation from 'expo-screen-orientation';
import { useRouter } from 'expo-router';
import { LayoutGrid, Moon, Smartphone, Sun, Type } from 'lucide-react-native';
import { useEffect } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';
import { SettingRow } from '@/components/settings/SettingRow';
import { SettingsGroup } from '@/components/settings/SettingsGroup';
import { ValueSlider } from '@/components/settings/ValueSlider';
import { AppText } from '@/components/ui/AppText';
import { Reveal } from '@/components/ui/Reveal';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SubScreen } from '@/components/ui/SubScreen';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { OrientationMode } from '@/types';

const TEXT_MIN = 14;
const TEXT_MAX = 72;

/** Theme, orientation, text size and widgets. */
export default function AppearanceSettingsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { settings, updateSettings, t } = useSettings();

  const orientationOptions: { value: OrientationMode; label: string }[] = [
    { value: 'auto', label: t('sa.auto') },
    { value: 'portrait', label: t('sa.portrait') },
    { value: 'landscape', label: t('sa.landscape') },
  ];

  // The orientation is a device lock, so it is applied as soon as it changes.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const apply = async () => {
      try {
        if (settings.orientation === 'portrait') {
          await ScreenOrientation.lockAsync(
            ScreenOrientation.OrientationLock.PORTRAIT_UP,
          );
        } else if (settings.orientation === 'landscape') {
          await ScreenOrientation.lockAsync(
            ScreenOrientation.OrientationLock.LANDSCAPE,
          );
        } else {
          await ScreenOrientation.unlockAsync();
        }
      } catch {
        // A device that refuses the lock keeps its current orientation.
      }
    };
    apply();
  }, [settings.orientation]);

  return (
    <SubScreen title={t('sa.title')}>
      <Reveal>
        <SettingsGroup title={t('sa.theme')}>
          <View style={styles.control}>
            <View style={styles.controlHead}>
              <View style={[styles.iconTile, { backgroundColor: colors.primarySoft }]}>
                <Sun size={18} color={colors.primary} strokeWidth={1.9} />
              </View>
              <View style={styles.controlText}>
                <AppText variant="bodyMedium">{t('sa.appTheme')}</AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {t('sa.appThemeDesc')}
                </AppText>
              </View>
            </View>
            <SegmentedControl
              accessibilityLabel={t('sa.appTheme')}
              value={settings.themeMode}
              onChange={(themeMode) => updateSettings({ themeMode })}
              options={[
                { value: 'system', label: t('sa.auto'), icon: Smartphone },
                { value: 'light', label: t('sa.light'), icon: Sun },
                { value: 'dark', label: t('sa.dark'), icon: Moon },
              ]}
            />
          </View>
        </SettingsGroup>
      </Reveal>

      <Reveal delay={60}>
        <SettingsGroup title={t('sa.orientation')}>
          <View style={styles.control}>
            <View style={styles.controlHead}>
              <View style={[styles.iconTile, { backgroundColor: colors.primarySoft }]}>
                <Smartphone size={18} color={colors.primary} strokeWidth={1.9} />
              </View>
              <View style={styles.controlText}>
                <AppText variant="bodyMedium">{t('sa.rotation')}</AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {t('sa.rotationDesc')}
                </AppText>
              </View>
            </View>
            <SegmentedControl
              accessibilityLabel={t('sa.orientation')}
              value={settings.orientation}
              onChange={(orientation) => updateSettings({ orientation })}
              options={orientationOptions}
            />
          </View>
        </SettingsGroup>
      </Reveal>

      <Reveal delay={120}>
        <SettingsGroup title={t('sa.textSize')}>
          <SettingRow
            icon={Type}
            title={t('sa.autoTextSize')}
            description={t('sa.autoTextSizeDesc')}
            right={
              <Switch
                value={settings.textSizeMode === 'auto'}
                onValueChange={(auto) =>
                  updateSettings({ textSizeMode: auto ? 'auto' : 'custom' })
                }
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('sa.autoTextSize')}
              />
            }
          />
          <View style={styles.sliderBlock}>
            <View style={styles.sliderHead}>
              <AppText variant="caption" color={colors.textMuted}>
                14
              </AppText>
              <AppText variant="smallMedium" color={colors.primary}>
                {settings.textSize} pt
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                72
              </AppText>
            </View>
            <ValueSlider
              value={settings.textSize}
              min={TEXT_MIN}
              max={TEXT_MAX}
              onChange={(textSize) =>
                // Dragging the slider takes over from Auto at once.
                updateSettings({ textSize, textSizeMode: 'custom' })
              }
              accessibilityLabel={t('sa.textSize')}
            />
            <AppText variant="caption" color={colors.textMuted} style={styles.sliderNote}>
              {settings.textSizeMode === 'auto'
                ? t('sa.followingDevice')
                : t('sa.ownSize')}
            </AppText>
          </View>
        </SettingsGroup>
      </Reveal>

      <Reveal delay={180}>
        <SettingsGroup title={t('sa.widgets')}>
          <SettingRow
            icon={LayoutGrid}
            title={t('sa.enableWidgets')}
            description={t('sa.enableWidgetsDesc')}
            right={
              <Switch
                value={settings.widgetsEnabled}
                onValueChange={(widgetsEnabled) => updateSettings({ widgetsEnabled })}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={colors.borderStrong}
                accessibilityLabel={t('sa.enableWidgets')}
              />
            }
          />
          <SettingRow
            icon={LayoutGrid}
            title={t('sa.openWidgets')}
            description={t('sa.openWidgetsDesc')}
            onPress={() => router.push('/widgets')}
          />
        </SettingsGroup>
      </Reveal>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  control: { padding: spacing.base, gap: spacing.md },
  controlHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  controlText: { flex: 1, gap: 2 },
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderBlock: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.base,
    gap: 2,
  },
  sliderHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  sliderNote: { lineHeight: 16, marginTop: spacing.xs },
});

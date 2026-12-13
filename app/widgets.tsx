import { Info, LayoutGrid, Plus, RefreshCw, RotateCcw, Smartphone } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SubScreen } from '@/components/ui/SubScreen';
import { WidgetBoard } from '@/components/widgets/WidgetBoard';
import {
  WIDGET_CATALOG,
  WidgetRenderer,
  widgetEntry,
} from '@/components/widgets/WidgetRenderer';
import { formatString } from '@/constants/i18n';
import { radius, spacing } from '@/constants/spacing';
import { DEFAULT_WIDGETS, useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import { syncHomeWidgets, widgetsAvailable } from '@/services/widgetService';
import type { WidgetKind } from '@/types';

/**
 * The six widgets are real home-screen widgets (Android and iOS). This page
 * explains how to add them, lets you update them now, and keeps the in-app
 * board as a live preview with resize controls.
 */
export default function WidgetsScreen() {
  const { colors } = useAppTheme();
  const { settings, widgets, setWidgets, updateSettings, t } = useSettings();
  const [updated, setUpdated] = useState(false);
  const canSync = widgetsAvailable();

  const addWidget = (kind: WidgetKind) => {
    const entry = widgetEntry(kind);
    setWidgets([
      ...widgets,
      {
        id: `widget-${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind,
        columns: entry.defaultColumns,
        rows: entry.defaultRows,
      },
    ]);
  };

  const refreshWidgets = async () => {
    await syncHomeWidgets(true);
    setUpdated(true);
    setTimeout(() => setUpdated(false), 2200);
  };

  return (
    <SubScreen title={t('settings.widgets')}>
      <View style={styles.intro}>
        <AppText variant="label" color={colors.primary}>
          {t('widgets.board')}
        </AppText>
        <AppText variant="title" style={styles.title}>
          {t('settings.widgets')}
        </AppText>
        <AppText variant="small" color={colors.textMuted} style={styles.subtitle}>
          {t('widgets.intro')}
        </AppText>
      </View>

      <Reveal delay={40}>
        <Card tone="primarySoft" style={styles.liveCard}>
          <View style={styles.liveRow}>
            <View style={[styles.iconTile, { backgroundColor: colors.surface }]}>
              <Smartphone size={17} color={colors.primary} strokeWidth={2} />
            </View>
            <View style={styles.liveText}>
              <AppText variant="smallMedium">{t('widgets.homeTitle')}</AppText>
              <AppText variant="caption" color={colors.textSecondary} style={styles.liveBody}>
                {t('widgets.homeBody')}
              </AppText>
            </View>
          </View>
          {canSync ? (
            <PressableScale
              onPress={refreshWidgets}
              scaleTo={0.96}
              accessibilityRole="button"
              accessibilityLabel={t('widgets.refresh')}
              style={[
                styles.refreshButton,
                { borderColor: colors.primaryBorder },
              ]}
            >
              <RefreshCw size={14} color={colors.primary} strokeWidth={2} />
              <AppText variant="caption" color={colors.primary}>
                {updated ? t('widgets.updated') : t('widgets.refresh')}
              </AppText>
            </PressableScale>
          ) : Platform.OS !== 'web' ? (
            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.liveBody}
            >
              {t('widgets.devBuild')}
            </AppText>
          ) : null}
        </Card>
      </Reveal>

      {!settings.widgetsEnabled ? (
        <Card style={styles.disabledCard}>
          <View style={styles.disabledHeader}>
            <View
              style={[styles.iconTile, { backgroundColor: colors.primarySoft }]}
            >
              <LayoutGrid size={17} color={colors.primary} strokeWidth={2} />
            </View>
            <AppText variant="smallMedium" style={styles.disabledTitle}>
              {t('widgets.off.title')}
            </AppText>
          </View>
          <AppText variant="caption" color={colors.textMuted}>
            {t('widgets.off.body')}
          </AppText>
          <Button
            label={t('widgets.off.button')}
            onPress={() => updateSettings({ widgetsEnabled: true })}
            style={styles.disabledButton}
          />
        </Card>
      ) : (
        <>
          <SectionHeader title={t('widgets.add')} style={styles.section} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.gallery}
            style={styles.galleryScroll}
          >
            {WIDGET_CATALOG.map((entry) => (
              <View
                key={entry.kind}
                style={[
                  styles.galleryCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.galleryPreview}>
                  <WidgetRenderer
                    kind={entry.kind}
                    rows={entry.previewRows}
                    columns={1}
                  />
                </View>
                <View style={styles.galleryFoot}>
                  <View style={styles.galleryText}>
                    <AppText variant="caption" numberOfLines={1}>
                      {t(entry.labelKey)}
                    </AppText>
                    <AppText
                      variant="caption"
                      color={colors.textMuted}
                      numberOfLines={1}
                    >
                      {entry.defaultColumns === 2
                        ? t('widgets.fullWidth')
                        : t('widgets.halfWidth')}{' '}
                      ·{' '}
                      {formatString(
                        entry.defaultRows === 1
                          ? t('widgets.rowOne')
                          : t('widgets.rows'),
                        { count: entry.defaultRows },
                      )}
                    </AppText>
                  </View>
                  <Pressable
                    onPress={() => addWidget(entry.kind)}
                    accessibilityRole="button"
                    accessibilityLabel={formatString(t('widgets.addA11y'), {
                      name: t(entry.labelKey),
                      description: t(entry.descriptionKey),
                    })}
                    hitSlop={10}
                    style={({ pressed }) => [
                      styles.addBadge,
                      { backgroundColor: colors.primarySoft },
                      pressed ? { opacity: 0.6, transform: [{ scale: 0.92 }] } : null,
                    ]}
                  >
                    <Plus size={12} color={colors.primary} strokeWidth={2.4} />
                  </Pressable>
                </View>
              </View>
            ))}
          </ScrollView>

          <SectionHeader
            title={t('widgets.onBoard')}
            actionLabel={widgets.length > 0 ? t('widgets.reset') : undefined}
            onAction={
              widgets.length > 0 ? () => setWidgets(DEFAULT_WIDGETS) : undefined
            }
            style={styles.section}
          />
          <WidgetBoard onAdd={addWidget} />

          <Reveal delay={80} style={styles.note}>
            <Info size={14} color={colors.gold} strokeWidth={1.9} />
            <AppText variant="caption" color={colors.textSecondary} style={styles.noteText}>
              {t('widgets.howTo')}
            </AppText>
          </Reveal>

          <Reveal delay={120} style={styles.resetRows}>
            <PressableScale
              onPress={() => setWidgets(DEFAULT_WIDGETS)}
              scaleTo={0.97}
              accessibilityRole="button"
              accessibilityLabel={t('widgets.reset')}
              style={styles.resetRow}
            >
              <RotateCcw size={14} color={colors.primary} strokeWidth={2} />
              <AppText variant="caption" color={colors.primary}>
                {t('widgets.reset')}
              </AppText>
            </PressableScale>
          </Reveal>
        </>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 2 },
  title: { marginTop: 1 },
  subtitle: { marginTop: 4, lineHeight: 19 },
  liveCard: { marginTop: spacing.base, gap: spacing.md },
  liveRow: { flexDirection: 'row', gap: spacing.md },
  liveText: { flex: 1, gap: 2 },
  liveBody: { lineHeight: 17 },
  refreshButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 34,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  disabledCard: { marginTop: spacing.base, gap: spacing.sm },
  disabledHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  disabledTitle: { flex: 1 },
  disabledButton: { alignSelf: 'flex-start', marginTop: spacing.xs },
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginTop: spacing.xl },
  galleryScroll: { flexGrow: 0, marginHorizontal: -20 },
  gallery: { gap: spacing.md, paddingHorizontal: 20 },
  galleryCard: {
    width: 190,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  galleryPreview: { height: 150 },
  galleryFoot: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  galleryText: { flex: 1, gap: 1 },
  addBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    alignItems: 'flex-start',
  },
  noteText: { flex: 1, lineHeight: 17 },
  resetRows: { marginTop: spacing.md },
  resetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: spacing.sm,
  },
});

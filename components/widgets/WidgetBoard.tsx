import {
  Check,
  Columns3,
  GripVertical,
  RectangleHorizontal,
  Trash2,
} from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  LinearTransition,
  useReducedMotion,
} from 'react-native-reanimated';
import { radius, spacing } from '@/constants/spacing';
import { useSettings } from '@/providers/SettingsProvider';
import { useAppTheme } from '@/providers/ThemeProvider';
import type { WidgetKind, WidgetPlacement } from '@/types';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { WidgetRenderer } from './WidgetRenderer';
import { WIDGET_GAP, WIDGET_ROW } from './WidgetFrame';

const MIN_ROWS = 1;
const MAX_ROWS = 5;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

type WidgetTileProps = {
  placement: WidgetPlacement;
  itemWidth: number;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
  onChangeRows: (rows: number) => void;
  onToggleColumns: () => void;
  onRemove: () => void;
};

function WidgetTile({
  placement,
  itemWidth,
  editing,
  onEdit,
  onDone,
  onChangeRows,
  onToggleColumns,
  onRemove,
}: WidgetTileProps) {
  const { colors } = useAppTheme();
  const { t } = useSettings();
  const [previewRows, setPreviewRows] = useState(placement.rows);
  const [resizing, setResizing] = useState(false);
  const dragging = useRef(false);
  const startRows = useRef(placement.rows);
  const draft = useRef(placement.rows);

  const placementRef = useRef(placement);
  placementRef.current = placement;
  const commitRef = useRef(onChangeRows);
  commitRef.current = onChangeRows;
  const editRef = useRef(onEdit);
  editRef.current = onEdit;

  useEffect(() => {
    if (dragging.current) return;
    draft.current = placement.rows;
    setPreviewRows(placement.rows);
  }, [placement.rows]);

  /**
   * One handle does both jobs: a tap opens the size controls, a vertical drag
   * resizes the widget in whole 92pt rows.
   */
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          dragging.current = true;
          setResizing(true);
          startRows.current = placementRef.current.rows;
          draft.current = placementRef.current.rows;
        },
        onPanResponderMove: (_event, gesture) => {
          const next = clamp(
            startRows.current + Math.round(gesture.dy / WIDGET_ROW),
            MIN_ROWS,
            MAX_ROWS,
          );
          if (next !== draft.current) {
            draft.current = next;
            setPreviewRows(next);
          }
        },
        onPanResponderRelease: (_event, gesture) => {
          dragging.current = false;
          setResizing(false);
          const moved = Math.abs(gesture.dy) > 5 || Math.abs(gesture.dx) > 5;
          if (!moved) {
            setPreviewRows(placementRef.current.rows);
            editRef.current();
            return;
          }
          commitRef.current(draft.current);
        },
        onPanResponderTerminate: () => {
          dragging.current = false;
          setResizing(false);
          commitRef.current(draft.current);
        },
      }),
    [],
  );

  const width = itemWidth * placement.columns + (placement.columns - 1) * WIDGET_GAP;

  return (
    <View style={{ width }}>
      <View style={{ height: previewRows * WIDGET_ROW }}>
        <WidgetRenderer
          kind={placement.kind}
          rows={previewRows}
          columns={placement.columns}
        />

        <View
          {...responder.panHandlers}
          accessible
          hitSlop={8}
          accessibilityRole="adjustable"
          accessibilityLabel={t('st.resize')}
          accessibilityValue={{ min: MIN_ROWS, max: MAX_ROWS, now: previewRows }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'increment') {
              onChangeRows(clamp(placement.rows + 1, MIN_ROWS, MAX_ROWS));
            } else if (event.nativeEvent.actionName === 'decrement') {
              onChangeRows(clamp(placement.rows - 1, MIN_ROWS, MAX_ROWS));
            }
          }}
          style={[
            styles.handle,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderStrong,
              shadowColor: colors.shadow,
            },
            editing ? { borderColor: colors.primary } : null,
          ]}
        >
          <GripVertical
            size={11}
            color={editing ? colors.primary : colors.textMuted}
            strokeWidth={2.2}
          />
        </View>

        {resizing ? (
          <View
            pointerEvents="none"
            style={[styles.rowPill, { backgroundColor: colors.primary }]}
          >
            <AppText variant="caption" color={colors.onPrimary} style={styles.rowPillText}>
              {t(previewRows === 1 ? 'st.rowsOne' : 'st.rowsMany').replace(
                '{count}',
                String(previewRows),
              )}
            </AppText>
          </View>
        ) : null}
      </View>

      {editing ? (
        <View
          style={[
            styles.controls,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Pressable
            onPress={onToggleColumns}
            accessibilityRole="button"
            accessibilityLabel={
              placement.columns === 2 ? t('st.full') : t('st.half')
            }
            style={({ pressed }) => [styles.control, pressed ? styles.pressed : null]}
          >
            {placement.columns === 2 ? (
              <Columns3 size={13} color={colors.primary} strokeWidth={2} />
            ) : (
              <RectangleHorizontal size={13} color={colors.primary} strokeWidth={2} />
            )}
            <AppText variant="caption" color={colors.primary} numberOfLines={1}>
              {placement.columns === 2 ? t('st.halfShort') : t('st.fullShort')}
            </AppText>
          </Pressable>

          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel={t('st.remove')}
            style={({ pressed }) => [styles.control, pressed ? styles.pressed : null]}
          >
            <Trash2 size={13} color={colors.danger} strokeWidth={2} />
            <AppText variant="caption" color={colors.danger} numberOfLines={1}>
              {t('st.removeShort')}
            </AppText>
          </Pressable>

          <Pressable
            onPress={onDone}
            accessibilityRole="button"
            accessibilityLabel={t('st.done')}
            style={({ pressed }) => [
              styles.done,
              { backgroundColor: colors.primarySoft },
              pressed ? styles.pressed : null,
            ]}
          >
            <Check size={13} color={colors.primary} strokeWidth={2.4} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** The interactive 2-column widget board, persisted in the settings store. */
export function WidgetBoard({ onAdd }: { onAdd?: (kind: WidgetKind) => void }) {
  const { colors } = useAppTheme();
  const { widgets, setWidgets, t } = useSettings();
  const window = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [boardWidth, setBoardWidth] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fallback = Math.max(280, Math.min(window.width, 620) - 2 * 20);
  const itemWidth = Math.max(
    110,
    ((boardWidth || fallback) - WIDGET_GAP) / 2,
  );

  const update = useCallback(
    (id: string, patch: Partial<WidgetPlacement>) => {
      setWidgets(
        widgets.map((widget) =>
          widget.id === id ? { ...widget, ...patch } : widget,
        ),
      );
    },
    [setWidgets, widgets],
  );

  const remove = useCallback(
    (id: string) => {
      setWidgets(widgets.filter((widget) => widget.id !== id));
      setEditingId(null);
    },
    [setWidgets, widgets],
  );

  if (widgets.length === 0) {
    return (
      <Card style={styles.empty}>
        <AppText variant="smallMedium">{t('st.emptyTitle')}</AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {t('st.emptyBody')}
        </AppText>
        {onAdd ? (
          <Pressable
            onPress={() => onAdd('next-prayer')}
            accessibilityRole="button"
            accessibilityLabel={t('st.addNextA11y')}
            style={({ pressed }) => [
              styles.emptyButton,
              { backgroundColor: colors.primary },
              pressed ? styles.pressed : null,
            ]}
          >
            <AppText variant="smallMedium" color={colors.onPrimary}>
              {t('st.addNext')}
            </AppText>
          </Pressable>
        ) : null}
      </Card>
    );
  }

  return (
    <View
      onLayout={(event) => setBoardWidth(event.nativeEvent.layout.width)}
      style={styles.grid}
    >
      {widgets.map((placement, index) => (
        <Animated.View
          key={placement.id}
          entering={
            reduceMotion
              ? undefined
              : FadeInDown.duration(300).delay(Math.min(index, 6) * 45)
          }
          exiting={reduceMotion ? undefined : FadeOutDown.duration(180)}
          layout={reduceMotion ? undefined : LinearTransition.springify().damping(20)}
        >
        <WidgetTile
          placement={placement}
          itemWidth={itemWidth}
          editing={editingId === placement.id}
          onEdit={() =>
            setEditingId((current) =>
              current === placement.id ? null : placement.id,
            )
          }
          onDone={() => setEditingId(null)}
          onChangeRows={(rows) => update(placement.id, { rows })}
          onToggleColumns={() =>
            update(placement.id, {
              columns: placement.columns === 2 ? 1 : 2,
            })
          }
          onRemove={() => remove(placement.id)}
        />
        </Animated.View>
      ))}
    </View>
  );
}

/**
 * A compact horizontal strip of the user's widgets, for the home screen.
 * Renders nothing when widgets are off or the board is empty.
 */
export function WidgetStrip({ limit = 4 }: { limit?: number }) {
  const { settings, widgets } = useSettings();

  if (!settings.widgetsEnabled || widgets.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.strip}
      style={styles.stripScroll}
    >
      {widgets.slice(0, limit).map((widget) => (
        // The widget keeps its own taps; the strip itself is not a button, so
        // the web build never nests two interactive elements.
        <View
          key={widget.id}
          accessible={false}
          style={styles.stripItem}
        >
          <WidgetRenderer kind={widget.kind} rows={2} columns={2} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: WIDGET_GAP,
    alignItems: 'flex-start',
  },
  handle: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    zIndex: 5,
  },
  rowPill: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  rowPillText: { fontSize: 10, lineHeight: 13 },
  controls: {
    marginTop: 6,
    minHeight: 36,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  done: {
    marginLeft: 'auto',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  empty: { gap: spacing.sm },
  emptyButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  stripScroll: {
    flexGrow: 0,
    marginHorizontal: -20,
  },
  strip: {
    gap: WIDGET_GAP,
    paddingHorizontal: 20,
  },
  stripItem: { width: 252 },
});

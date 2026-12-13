import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { useAppTheme } from '@/providers/ThemeProvider';

type ValueSliderProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
  accessibilityLabel: string;
};

const THUMB = 26;
const TRACK = 6;

/**
 * A lightweight slider built on PanResponder, so it works without an extra
 * native dependency. Taps and drags both move the thumb.
 */
export function ValueSlider({
  value,
  min,
  max,
  step = 1,
  disabled = false,
  onChange,
  accessibilityLabel,
}: ValueSliderProps) {
  const { colors } = useAppTheme();
  const [width, setWidth] = useState(0);

  const widthRef = useRef(0);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const disabledRef = useRef(disabled);
  const startLeft = useRef(0);

  valueRef.current = value;
  onChangeRef.current = onChange;
  disabledRef.current = disabled;

  const commit = (x: number) => {
    const usable = widthRef.current;
    if (usable <= 0 || disabledRef.current) return;
    const ratio = Math.min(1, Math.max(0, x / usable));
    const raw = min + ratio * (max - min);
    const next = Math.min(max, Math.max(min, Math.round(raw / step) * step));
    if (next !== valueRef.current) {
      valueRef.current = next;
      onChangeRef.current(next);
    }
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabledRef.current,
        onStartShouldSetPanResponderCapture: () => false,
        onMoveShouldSetPanResponder: () => !disabledRef.current,
        onPanResponderGrant: (event) => {
          startLeft.current = Math.max(0, event.nativeEvent.locationX - THUMB / 2);
          commit(startLeft.current);
        },
        onPanResponderMove: (_event, gesture) => {
          commit(startLeft.current + gesture.dx);
        },
      }),
    // min/max/step are constant for the life of this slider.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const ratio = (value - min) / (max - min);
  const progress = Math.max(0, Math.min(1, ratio));

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value }}
      accessibilityState={{ disabled }}
      onLayout={(event) => {
        const next = event.nativeEvent.layout.width;
        widthRef.current = next;
        setWidth(next);
      }}
      style={styles.wrap}
      {...responder.panHandlers}
    >
      <View
        style={[
          styles.track,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${progress * 100}%`,
              backgroundColor: disabled ? colors.borderStrong : colors.primary,
            },
          ]}
        />
      </View>
      <View
        pointerEvents="none"
        style={[
          styles.thumb,
          {
            left: Math.max(0, Math.min(width - THUMB, progress * width - THUMB / 2)),
            backgroundColor: disabled ? colors.surfaceMuted : colors.surface,
            borderColor: disabled ? colors.borderStrong : colors.primary,
            shadowColor: colors.shadow,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 44,
    justifyContent: 'center',
  },
  track: {
    height: TRACK,
    borderRadius: TRACK,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  fill: { height: '100%', borderRadius: TRACK },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 2,
    shadowOpacity: 0.16,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});

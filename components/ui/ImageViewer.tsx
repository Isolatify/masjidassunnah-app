import { Image } from 'expo-image';
import { X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;

type ImageViewerProps = {
  visible: boolean;
  uri: string | null;
  title?: string;
  onClose: () => void;
};

/**
 * Full-screen event photo. Pinch to zoom, drag to move, double-tap to zoom in
 * or back out, and the close button returns to the event.
 */
export function ImageViewer({ visible, uri, title, onClose }: ImageViewerProps) {
  const insets = useSafeAreaInsets();
  const [box, setBox] = useState({ width: 0, height: 0 });

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  // Every open starts from the fitted photo.
  useEffect(() => {
    if (!visible) return;
    scale.value = 1;
    savedScale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    savedX.value = 0;
    savedY.value = 0;
  }, [visible, scale, savedScale, translateX, translateY, savedX, savedY]);

  const limit = (value: number, total: number, zoom: number) => {
    'worklet';
    const edge = Math.max(0, ((zoom - 1) * total) / 2);
    return clamp(value, -edge, edge);
  };

  const pinch = Gesture.Pinch()
    .onUpdate((event) => {
      scale.value = clamp(savedScale.value * event.scale, MIN_SCALE, MAX_SCALE);
    })
    .onEnd(() => {
      if (scale.value <= MIN_SCALE + 0.02) {
        scale.value = withTiming(MIN_SCALE);
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
        savedScale.value = MIN_SCALE;
        savedX.value = 0;
        savedY.value = 0;
        return;
      }
      savedScale.value = scale.value;
      const nextX = limit(translateX.value, box.width, scale.value);
      const nextY = limit(translateY.value, box.height, scale.value);
      translateX.value = withTiming(nextX);
      translateY.value = withTiming(nextY);
      savedX.value = nextX;
      savedY.value = nextY;
    });

  const pan = Gesture.Pan()
    .averageTouches(true)
    .onUpdate((event) => {
      if (savedScale.value <= MIN_SCALE) return;
      translateX.value = savedX.value + event.translationX;
      translateY.value = savedY.value + event.translationY;
    })
    .onEnd(() => {
      if (savedScale.value <= MIN_SCALE) return;
      const nextX = limit(translateX.value, box.width, savedScale.value);
      const nextY = limit(translateY.value, box.height, savedScale.value);
      translateX.value = withTiming(nextX);
      translateY.value = withTiming(nextY);
      savedX.value = nextX;
      savedY.value = nextY;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(260)
    .onEnd((_event, success) => {
      if (!success) return;
      if (savedScale.value > MIN_SCALE) {
        scale.value = withTiming(MIN_SCALE);
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
        savedScale.value = MIN_SCALE;
        savedX.value = 0;
        savedY.value = 0;
        return;
      }
      scale.value = withTiming(DOUBLE_TAP_SCALE);
      savedScale.value = DOUBLE_TAP_SCALE;
    });

  const gesture = Gesture.Simultaneous(pinch, pan, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={styles.backdrop}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setBox({ width, height });
        }}
      >
        <GestureDetector gesture={gesture}>
          <Animated.View style={[styles.stage, animatedStyle]}>
            {uri ? (
              <Image
                source={{ uri }}
                style={styles.image}
                contentFit="contain"
                transition={160}
                accessibilityLabel={title ?? 'Event photo'}
              />
            ) : null}
          </Animated.View>
        </GestureDetector>

        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close photo"
          style={[styles.close, { top: insets.top + 10 }]}
          hitSlop={12}
        >
          <X size={20} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>

        <View
          pointerEvents="none"
          style={[styles.hint, { bottom: Math.max(insets.bottom, 16) + 8 }]}
        >
          <AppText style={styles.hintText}>
            Pinch to zoom · double-tap to reset
          </AppText>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%' },
  close: {
    position: 'absolute',
    right: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  hint: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  hintText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11.5,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
});

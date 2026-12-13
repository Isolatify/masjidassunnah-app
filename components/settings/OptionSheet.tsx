import { Check, X } from 'lucide-react-native';
import { useEffect } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { gutter, radius, spacing } from '@/constants/spacing';
import { fonts } from '@/constants/typography';
import { useAppTheme } from '@/providers/ThemeProvider';
import { AppText } from '../ui/AppText';
import { Glass } from '../ui/Glass';

export type SheetOption<T extends string | number> = {
  value: T;
  label: string;
  hint?: string;
};

type OptionSheetProps<T extends string | number> = {
  visible: boolean;
  title: string;
  options: SheetOption<T>[];
  value: T;
  onSelect: (value: T) => void;
  onClose: () => void;
};

/** A bottom sheet of single-choice rows, in the One UI manner. */
export function OptionSheet<T extends string | number>({
  visible,
  title,
  options,
  value,
  onSelect,
  onClose,
}: OptionSheetProps<T>) {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!visible) {
      progress.value = 0;
      return;
    }
    progress.value = 0;
    progress.value = withTiming(1, {
      duration: reduceMotion ? 0 : 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [visible, reduceMotion, progress]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value * 0.42,
  }));

  const panelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 40 }],
  }));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={StyleSheet.absoluteFill}>
        <Animated.View pointerEvents="none" style={[styles.scrim, backdropStyle]} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close options"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <View
          pointerEvents="box-none"
          style={[styles.anchor, { paddingBottom: Math.max(insets.bottom, 12) }]}
        >
          <Animated.View style={panelStyle}>
            <Glass radius={26} variant="strong" style={styles.panel}>
              <View style={styles.header}>
                <AppText style={styles.title}>{title}</AppText>
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.close,
                    { backgroundColor: colors.surfaceMuted },
                    pressed ? { opacity: 0.6 } : null,
                  ]}
                >
                  <X size={16} color={colors.textSecondary} strokeWidth={2} />
                </Pressable>
              </View>
              <ScrollView
                style={styles.list}
                contentContainerStyle={styles.listContent}
                bounces={false}
                showsVerticalScrollIndicator={false}
              >
                {options.map((option) => {
                  const selected = option.value === value;
                  return (
                    <Pressable
                      key={String(option.value)}
                      onPress={() => {
                        onSelect(option.value);
                        onClose();
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      accessibilityLabel={option.label}
                      style={({ pressed }) => [
                        styles.option,
                        selected
                          ? { backgroundColor: colors.primarySoft }
                          : null,
                        pressed ? { opacity: 0.7 } : null,
                      ]}
                    >
                      <View style={styles.optionText}>
                        <AppText
                          variant="bodyMedium"
                          color={selected ? colors.primary : colors.text}
                        >
                          {option.label}
                        </AppText>
                        {option.hint ? (
                          <AppText variant="caption" color={colors.textMuted}>
                            {option.hint}
                          </AppText>
                        ) : null}
                      </View>
                      {selected ? (
                        <Check size={18} color={colors.primary} strokeWidth={2.2} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </Glass>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#04100A',
  },
  anchor: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: gutter,
  },
  panel: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    maxHeight: '78%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  title: {
    flex: 1,
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
  close: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { flexGrow: 0 },
  listContent: { paddingHorizontal: spacing.sm, gap: 2 },
  option: {
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  optionText: { flex: 1, gap: 1 },
});

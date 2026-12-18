import { HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  cornerRadius,
  font,
  foregroundStyle,
  frame,
  kerning,
  lineLimit,
  monospacedDigit,
  padding,
  strokeBorder,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { Rule } from './primitives.ios';
import { paletteFor, type NextPrayerProps } from './types';

const NextPrayerWidget = (props: NextPrayerProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <ZStack
      alignment="topLeading"
      modifiers={[containerBackground(p.cardTop, 'widget'), cornerRadius(26)]}
    >
      {/* The card: a green gradient with a gold hairline over it. */}
      <Text
        modifiers={[
          cornerRadius(26),
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
          background({
            type: 'linearGradient',
            colors: [p.cardTop, p.cardBottom],
            startPoint: { x: 0, y: 0 },
            endPoint: { x: 0.85, y: 1 },
          }),
          strokeBorder({ content: p.edge, cornerRadius: 26 }),
        ]}
      >
        {}
      </Text>

      <VStack alignment="leading" spacing={0} modifiers={[padding({ all: 14 })]}>
        <HStack spacing={6}>
          <Image systemName="moon.stars.fill" size={10} color={p.gold} />
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'bold' }),
              foregroundStyle(p.gold),
              kerning(1.1),
              textCase('uppercase'),
              lineLimit(1),
            ]}
          >
            {props.label}
          </Text>
          <Spacer />
          <Text
            modifiers={[
              font({ size: 8.5, weight: 'bold' }),
              foregroundStyle(p.gold),
              kerning(0.8),
              textCase('uppercase'),
              padding({ horizontal: 7, vertical: 3 }),
              background(p.onCardFaint),
              cornerRadius(8),
            ]}
          >
            {props.day}
          </Text>
        </HStack>

        <VStack alignment="leading" spacing={1} modifiers={[padding({ top: 8 })]}>
          <HStack alignment="firstTextBaseline" spacing={8}>
            <Text
              modifiers={[
                font({ size: 27, weight: 'bold' }),
                foregroundStyle(p.onCard),
                lineLimit(1),
              ]}
            >
              {props.name}
            </Text>
            <Spacer />
            <Text
              modifiers={[
                font({ size: 15, weight: 'medium' }),
                foregroundStyle(p.gold),
                lineLimit(1),
              ]}
            >
              {props.arabic}
            </Text>
          </HStack>
          <Text
            modifiers={[
              font({ size: 10.5, weight: 'medium' }),
              foregroundStyle(p.onCardMuted),
              lineLimit(1),
            ]}
          >
            {props.time}
          </Text>
        </VStack>

        <Text
          modifiers={[
            font({ size: 30, weight: 'bold', design: 'rounded' }),
            foregroundStyle(p.onCard),
            kerning(-0.9),
            monospacedDigit(),
            lineLimit(1),
            padding({ top: 7, bottom: 4 }),
          ]}
        >
          {props.countdown}
        </Text>

        <HStack spacing={6}>
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'semibold' }),
              foregroundStyle(p.onCardMuted),
              kerning(0.9),
              textCase('uppercase'),
            ]}
          >
            {props.iqamahLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 12, weight: 'semibold' }),
              foregroundStyle(p.onCard),
              lineLimit(1),
            ]}
          >
            {props.iqamah}
          </Text>
        </HStack>

        <Spacer />

        <HStack spacing={6}>
          <Rule color={p.gold} height={12} />
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'semibold' }),
              foregroundStyle(p.gold),
              lineLimit(1),
            ]}
          >
            {props.hint}
          </Text>
        </HStack>
      </VStack>
    </ZStack>
  );
};

export default createWidget('NextPrayerWidget', NextPrayerWidget, {
  dark: false,
  label: 'Next prayer',
  name: 'Fajr',
  arabic: 'الفجر',
  time: '4:24 AM',
  day: 'Today',
  countdown: '02:14:09',
  iqamah: '4:44 AM',
  iqamahLabel: 'Iqamah',
  hint: 'Full timetable',
  progress: 0.32,
});

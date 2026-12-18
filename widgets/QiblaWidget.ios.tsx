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
  padding,
  rotationEffect,
  strokeBorder,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { Rule } from './primitives.ios';
import { paletteFor, type QiblaProps } from './types';

const POINTS = [
  { key: 'N', angle: 0 },
  { key: 'E', angle: 90 },
  { key: 'S', angle: 180 },
  { key: 'W', angle: 270 },
];

/**
 * A rose drawn with the layout: the four compass points on a hairline ring
 * and a gold needle turned to the bearing. The top of the ring is the
 * direction the phone faces, which is how the compass on the Qibla screen
 * reads too.
 */
const QiblaWidget = (props: QiblaProps) => {
  'widget';
  const p = paletteFor(props.dark);
  const bearing = Number(props.bearing) || 0;
  return (
    <ZStack
      alignment="topLeading"
      modifiers={[containerBackground(p.cardTop, 'widget'), cornerRadius(26)]}
    >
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
          <Image systemName="location.north.fill" size={10} color={p.gold} />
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
        </HStack>

        <HStack spacing={10} modifiers={[padding({ top: 10 })]}>
          <VStack alignment="leading" spacing={0}>
            <Text
              modifiers={[
                font({ size: 26, weight: 'bold', design: 'rounded' }),
                foregroundStyle(p.onCard),
                kerning(-0.6),
                lineLimit(1),
              ]}
            >
              {props.degrees}
            </Text>
            <Text
              modifiers={[
                font({ size: 11, weight: 'medium' }),
                foregroundStyle(p.onCardMuted),
                lineLimit(1),
              ]}
            >
              {props.direction}
            </Text>
            <Text
              modifiers={[
                font({ size: 10 }),
                foregroundStyle(p.onCardMuted),
                lineLimit(1),
                padding({ top: 4 }),
              ]}
            >
              {props.distance}
            </Text>
          </VStack>
          <Spacer />

          {/* The rose: compass points, then the needle turned to the Qibla. */}
          <ZStack
            modifiers={[
              padding({ all: 5 }),
              cornerRadius(54),
              background(p.onCardFaint),
              strokeBorder({ content: p.rim, cornerRadius: 54 }),
            ]}
          >
            {POINTS.map((point) => (
              <VStack
                key={point.key}
                modifiers={[rotationEffect(point.angle), padding({ bottom: 78 })]}
              >
                <Text
                  modifiers={[
                    font({ size: 8.5, weight: 'bold' }),
                    foregroundStyle(point.key === 'N' ? p.gold : p.onCardMuted),
                    kerning(0.5),
                  ]}
                >
                  {point.key}
                </Text>
              </VStack>
            ))}
            <VStack modifiers={[rotationEffect(bearing), padding({ bottom: 40 })]}>
              <Rule color={p.gold} radius={1} />
            </VStack>
            <Rule color={p.gold} radius={4} />
          </ZStack>
        </HStack>

        <Spacer />

        <HStack spacing={6}>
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

export default createWidget('QiblaWidget', QiblaWidget, {
  dark: false,
  label: 'Qibla',
  degrees: '292°',
  bearing: 292,
  direction: 'West-northwest',
  distance: '12,340 km to Makkah',
  hint: 'Open the compass',
});

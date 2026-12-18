import { HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  cornerRadius,
  font,
  foregroundStyle,
  frame,
  kerning,
  lineHeight,
  lineLimit,
  padding,
  strokeBorder,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { Rule } from './primitives.ios';
import { paletteFor, type SilentProps } from './types';

const SilentMosqueWidget = (props: SilentProps) => {
  'widget';
  const p = paletteFor(props.dark);
  const on = props.active === true;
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
          <Image systemName="bell.slash.fill" size={10} color={p.gold} />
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
          {/* The state pill, gold when the phone is quiet. */}
          <HStack
            spacing={4}
            modifiers={[
              padding({ horizontal: 8, vertical: 3 }),
              cornerRadius(9),
              background(on ? p.gold : p.onCardFaint),
              strokeBorder({ content: on ? p.gold : p.rim, cornerRadius: 9 }),
            ]}
          >
            <Text
              modifiers={[
                cornerRadius(3),
                frame({ width: 6, height: 6 }),
                background(on ? p.pillText : p.onCardMuted),
              ]}
            >
              {}
            </Text>
            <Text
              modifiers={[
                font({ size: 8.5, weight: 'bold' }),
                foregroundStyle(on ? p.pillText : p.onCardMuted),
                kerning(0.8),
                textCase('uppercase'),
                lineLimit(1),
              ]}
            >
              {props.scope}
            </Text>
          </HStack>
        </HStack>

        <Text
          modifiers={[
            font({ size: 24, weight: 'bold' }),
            foregroundStyle(p.onCard),
            kerning(-0.5),
            lineLimit(1),
            padding({ top: 9 }),
          ]}
        >
          {props.state}
        </Text>
        <Text
          modifiers={[
            font({ size: 11 }),
            foregroundStyle(p.onCardMuted),
            lineHeight(15),
            lineLimit(2),
            padding({ top: 5 }),
          ]}
        >
          {props.hint}
        </Text>

        <Spacer />

        <HStack spacing={6}>
          <Rule color={on ? p.gold : p.onCardFaint} />
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'bold' }),
              foregroundStyle(on ? p.gold : p.onCardMuted),
              kerning(0.8),
              textCase('uppercase'),
              lineLimit(1),
            ]}
          >
            {props.scope}
          </Text>
        </HStack>
      </VStack>
    </ZStack>
  );
};

export default createWidget('SilentMosqueWidget', SilentMosqueWidget, {
  dark: false,
  label: 'Silent in Mosque',
  state: 'Quiet in the masjid',
  scope: 'Off',
  hint: 'Silences media and calls while you are here. Favourites can still ring.',
  active: false,
});

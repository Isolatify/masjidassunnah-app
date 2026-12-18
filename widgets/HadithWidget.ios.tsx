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
  multilineTextAlignment,
  padding,
  strokeBorder,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { Rule } from './primitives.ios';
import { paletteFor, type HadithProps } from './types';

const HadithWidget = (props: HadithProps) => {
  'widget';
  const p = paletteFor(props.dark);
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
          <Image systemName="book.fill" size={10} color={p.gold} />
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

        {props.arabic ? (
          <Text
            modifiers={[
              font({ size: 14, weight: 'medium' }),
              foregroundStyle(p.gold),
              lineLimit(1),
              multilineTextAlignment('trailing'),
              frame({ maxWidth: Infinity }),
              padding({ top: 8 }),
            ]}
          >
            {props.arabic}
          </Text>
        ) : null}

        {/* The gold rule that marks a quotation, as in the app. */}
        <HStack alignment="top" spacing={9} modifiers={[padding({ top: 7 })]}>
          <Rule color={p.gold} />
          <Text
            modifiers={[
              font({ size: 12.5, weight: 'medium' }),
              foregroundStyle(p.onCard),
              lineHeight(17),
              lineLimit(4),
            ]}
          >
            {props.text}
          </Text>
        </HStack>

        <Spacer />

        <HStack spacing={6} modifiers={[padding({ top: 9 })]}>
          <Rule color={p.gold} height={12} />
          <Text
            modifiers={[font({ size: 10 }), foregroundStyle(p.onCardMuted), lineLimit(1)]}
          >
            {props.source}
          </Text>
        </HStack>
      </VStack>
    </ZStack>
  );
};

export default createWidget('HadithWidget', HadithWidget, {
  dark: false,
  label: 'Hadith of the day',
  text: 'The best of you are those who learn the Quran and teach it.',
  source: 'Sahih al-Bukhari · Bukhari 5027',
  arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.',
  hint: 'Read in the app',
});

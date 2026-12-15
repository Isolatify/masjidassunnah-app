import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  lineLimit,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { HadithProps } from './types';

const HadithWidget = (props: HadithProps) => {
  'widget';
  return (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[padding({ all: 14 }), containerBackground('#046739', 'widget')]}
    >
      <VStack alignment="leading" spacing={1}>
        <Text modifiers={[font({ size: 9, weight: 'bold' }), foregroundStyle('#E8C97A')]}>
          DAILY REMINDER
        </Text>
        <Text modifiers={[font({ size: 16, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>
          {props.label}
        </Text>
      </VStack>
      <Text modifiers={[font({ size: 14, weight: 'medium' }), foregroundStyle('#FFFFFF'), lineLimit(4)]}>
        {props.text}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 10, weight: 'semibold' }), foregroundStyle('#E8C97A')]}>
        {props.source}
      </Text>
    </VStack>
  );
};

export default createWidget('HadithWidget', HadithWidget, {
  label: 'Hadith of the day',
  text: 'The best of you are those who learn the Quran and teach it.',
  source: 'Sahih al-Bukhari',
});

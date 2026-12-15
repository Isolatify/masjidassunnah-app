import { Column, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { HadithProps } from './types';

const HadithWidget = (props: HadithProps) => {
  'widget';
  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#046739'), paddingAll(14)]}
    >
      <Column>
        <Text color='#E8C97A' style={{ fontSize: 9, fontWeight: '700', letterSpacing: 1.2}}>
          DAILY REMINDER
        </Text>
        <Text color='#FFFFFF' style={{ fontSize: 16, fontWeight: '700'}}>
          {props.label}
        </Text>
      </Column>
      <Text
        maxLines={4}
        overflow="ellipsis"
        color='#FFFFFF' style={{ fontSize: 14, lineHeight: 19, fontWeight: '500'}}
      >
        {props.text}
      </Text>
      <Spacer />
      <Text color='#E8C97A' style={{ fontSize: 10, fontWeight: '600'}}>
        {props.source}
      </Text>
    </Column>
  );
};

export default createWidget('HadithWidget', HadithWidget, {
  label: 'Hadith of the day',
  text: 'The best of you are those who learn the Quran and teach it.',
  source: 'Sahih al-Bukhari',
});

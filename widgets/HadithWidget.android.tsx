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
      <Text color='#E8C97A' style={{ fontSize: 11, fontWeight: '700'}}>
        {props.label}
      </Text>
      <Text
        maxLines={4}
        overflow="ellipsis"
        color='#FFFFFF' style={{ fontSize: 13, lineHeight: 18}}
      >
        {props.text}
      </Text>
      <Spacer />
      <Text color='rgba(255,255,255,0.6)' style={{ fontSize: 10}}>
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

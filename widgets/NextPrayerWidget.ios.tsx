import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { NextPrayerProps } from './types';

const NextPrayerWidget = (props: NextPrayerProps) => {
  'widget';
  return (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        padding({ all: 14 }),
        containerBackground('#046739', 'widget'),
      ]}
    >
      <VStack alignment="leading" spacing={1}>
        <Text modifiers={[font({ size: 9, weight: 'bold' }), foregroundStyle('#E8C97A')]}>
          MASJID AS-SUNNAH
        </Text>
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle('rgba(255,255,255,0.75)')]}>
          {props.label}
        </Text>
      </VStack>
      <HStack alignment="center">
        <VStack alignment="leading" spacing={0}>
          <Text modifiers={[font({ size: 24, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>
            {props.name}
          </Text>
          <Text modifiers={[font({ size: 12 }), foregroundStyle('rgba(255,255,255,0.62)')]}>
            {props.arabic}
          </Text>
        </VStack>
        <Spacer />
        <Text modifiers={[font({ size: 15, weight: 'bold' }), foregroundStyle('#E8C97A')]}>
          {props.time}
        </Text>
      </HStack>
      <Text modifiers={[font({ size: 11 }), foregroundStyle('rgba(255,255,255,0.72)')]}>
        {props.dateLabel}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.6)')]}>
        {props.hint}
      </Text>
    </VStack>
  );
};

export default createWidget('NextPrayerWidget', NextPrayerWidget, {
  label: 'Next prayer',
  name: 'Fajr',
  arabic: 'الفجر',
  time: '4:24 AM',
  dateLabel: 'Today at the masjid',
  hint: 'Open the app for the full timetable',
});

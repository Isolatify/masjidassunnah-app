import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { PrayerTimesProps } from './types';

const PrayerTimesWidget = (props: PrayerTimesProps) => {
  'widget';
  return (
    <VStack
      alignment="leading"
      spacing={3}
      modifiers={[padding({ all: 12 }), containerBackground('#046739', 'widget')]}
    >
      <HStack>
        <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle('#E8C97A')]}>
          {props.label}
        </Text>
        <Spacer />
        <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.6)')]}>
          {props.dateLabel}
        </Text>
      </HStack>
      {props.rows.map((row) => (
        <HStack key={row.name} spacing={4}>
          <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle('#FFFFFF')]}>
            {row.name}
          </Text>
          <Spacer />
          <Text modifiers={[font({ size: 12 }), foregroundStyle('rgba(255,255,255,0.82)')]}>
            {row.athan}
          </Text>
          <Text modifiers={[font({ size: 11 }), foregroundStyle('rgba(255,255,255,0.55)')]}>
            {row.iqamah}
          </Text>
        </HStack>
      ))}
      <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.55)')]}>
        {props.footer}
      </Text>
    </VStack>
  );
};

export default createWidget('PrayerTimesWidget', PrayerTimesWidget, {
  label: 'Prayer times',
  dateLabel: 'Today',
  rows: [
    { name: 'Fajr', athan: '4:04 AM', iqamah: '4:24 AM' },
    { name: 'Dhuhr', athan: '12:50 PM', iqamah: '1:30 PM' },
    { name: 'Asr', athan: '4:35 PM', iqamah: '4:55 PM' },
    { name: 'Maghrib', athan: '8:01 PM', iqamah: '8:06 PM' },
    { name: 'Isha', athan: '9:38 PM', iqamah: '9:48 PM' },
  ],
  footer: 'Athan · Iqamah',
});

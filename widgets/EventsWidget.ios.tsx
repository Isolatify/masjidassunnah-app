import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  lineLimit,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { EventsProps } from './types';

const EventsWidget = (props: EventsProps) => {
  'widget';
  return (
    <VStack
      alignment="leading"
      spacing={5}
      modifiers={[padding({ all: 14 }), containerBackground('#046739', 'widget')]}
    >
      <HStack>
        <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle('#E8C97A')]}>
          {props.label}
        </Text>
        <Spacer />
      </HStack>
      {props.items.map((item) => (
        <VStack key={item.title} alignment="leading" spacing={1}>
          <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle('#FFFFFF'), lineLimit(2)]}>
            {item.title}
          </Text>
          <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.65)')]}>
            {item.date}
          </Text>
        </VStack>
      ))}
      <Spacer />
      <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.55)')]}>
        {props.footer}
      </Text>
    </VStack>
  );
};

export default createWidget('EventsWidget', EventsWidget, {
  label: 'Masjid events',
  items: [
    { title: 'Umrah 2026/2027', date: 'Wed 30 Dec' },
    { title: 'Weekly halaqah', date: 'Fri 18 Dec' },
  ],
  footer: 'Open the app for details',
});

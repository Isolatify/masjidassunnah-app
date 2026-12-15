import { Column, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { EventsProps } from './types';

const EventsWidget = (props: EventsProps) => {
  'widget';
  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#046739'), paddingAll(14)]}
    >
      <Column>
        <Text color='#E8C97A' style={{ fontSize: 9, fontWeight: '700', letterSpacing: 1.2}}>
          COMMUNITY
        </Text>
        <Text color='#FFFFFF' style={{ fontSize: 16, fontWeight: '700'}}>
          {props.label}
        </Text>
      </Column>
      {props.items.map((item) => (
        <Column key={item.title}>
          <Text
            maxLines={1}
            overflow="ellipsis"
            color='#FFFFFF' style={{ fontSize: 14, fontWeight: '600'}}
          >
            {item.title}
          </Text>
          <Text color='#E8C97A' style={{ fontSize: 10, fontWeight: '500'}}>
            {item.date}
          </Text>
        </Column>
      ))}
      <Text color='rgba(255,255,255,0.55)' style={{ fontSize: 10}}>
        MASJID AS-SUNNAH · {props.footer}
      </Text>
    </Column>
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

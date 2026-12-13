import { Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxHeight,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { NextPrayerProps } from './types';

const NextPrayerWidget = (props: NextPrayerProps) => {
  'widget';
  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#046739'), paddingAll(14)]}
    >
      <Text color='#E8C97A' style={{ fontSize: 11, fontWeight: '700'}}>
        {props.label}
      </Text>
      <Row horizontalArrangement="spaceBetween" modifiers={[fillMaxWidth()]}>
        <Text color='#FFFFFF' style={{ fontSize: 24, fontWeight: '700'}}>
          {props.name}
        </Text>
        <Text color='#FFFFFF' style={{ fontSize: 15, fontWeight: '600'}}>
          {props.time}
        </Text>
      </Row>
      <Text color='rgba(255,255,255,0.72)' style={{ fontSize: 12}}>
        {props.dateLabel}
      </Text>
      <Spacer modifiers={[fillMaxHeight(0.05)]} />
      <Text color='rgba(255,255,255,0.6)' style={{ fontSize: 11}}>
        {props.hint}
      </Text>
    </Column>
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

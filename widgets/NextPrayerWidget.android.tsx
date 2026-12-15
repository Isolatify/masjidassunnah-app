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
      <Column>
        <Text color='#E8C97A' style={{ fontSize: 9, fontWeight: '700', letterSpacing: 1.2}}>
          MASJID AS-SUNNAH
        </Text>
        <Text color='rgba(255,255,255,0.72)' style={{ fontSize: 11, fontWeight: '600'}}>
          {props.label}
        </Text>
      </Column>
      <Row horizontalArrangement="spaceBetween" modifiers={[fillMaxWidth()]}>
        <Column>
          <Text color='#FFFFFF' style={{ fontSize: 25, fontWeight: '700'}}>
            {props.name}
          </Text>
          <Text color='rgba(255,255,255,0.62)' style={{ fontSize: 12}}>
            {props.arabic}
          </Text>
        </Column>
        <Text color='#E8C97A' style={{ fontSize: 17, fontWeight: '700'}}>
          {props.time}
        </Text>
      </Row>
      <Text color='rgba(255,255,255,0.72)' style={{ fontSize: 12}}>
        {props.dateLabel} · {props.hint}
      </Text>
      <Spacer modifiers={[fillMaxHeight(0.03)]} />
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

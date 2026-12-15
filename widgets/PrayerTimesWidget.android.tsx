import { Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { PrayerTimesProps } from './types';

const PrayerTimesWidget = (props: PrayerTimesProps) => {
  'widget';
  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#046739'), paddingAll(12)]}
    >
      <Row horizontalArrangement="spaceBetween" modifiers={[fillMaxWidth()]}>
        <Column>
          <Text color='#E8C97A' style={{ fontSize: 10, fontWeight: '700', letterSpacing: 1.1}}>
            MASJID AS-SUNNAH
          </Text>
          <Text color='#FFFFFF' style={{ fontSize: 17, fontWeight: '700'}}>
            {props.label}
          </Text>
        </Column>
        <Text color='rgba(255,255,255,0.72)' style={{ fontSize: 10}}>
          {props.dateLabel}
        </Text>
      </Row>
      <Row horizontalArrangement="spaceBetween" modifiers={[fillMaxWidth()]}>
        <Text color='rgba(255,255,255,0.55)' style={{ fontSize: 9, fontWeight: '700'}}>PRAYER</Text>
        <Text color='rgba(255,255,255,0.55)' style={{ fontSize: 9, fontWeight: '700'}}>ATHAN</Text>
        <Text color='rgba(255,255,255,0.55)' style={{ fontSize: 9, fontWeight: '700'}}>IQAMAH</Text>
      </Row>
      {props.rows.map((row) => (
        <Row
          key={row.name}
          horizontalArrangement="spaceBetween"
          modifiers={[fillMaxWidth()]}
        >
          <Text color='#FFFFFF' style={{ fontSize: 13, fontWeight: '600'}}>
            {row.name}
          </Text>
          <Text color='rgba(255,255,255,0.92)' style={{ fontSize: 13, fontWeight: '500'}}>
            {row.athan}
          </Text>
          <Text color='#E8C97A' style={{ fontSize: 12, fontWeight: '600'}}>
            {row.iqamah}
          </Text>
        </Row>
      ))}
      <Text color='rgba(255,255,255,0.55)' style={{ fontSize: 10}}>
        {props.footer} · Lakemba, NSW
      </Text>
    </Column>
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

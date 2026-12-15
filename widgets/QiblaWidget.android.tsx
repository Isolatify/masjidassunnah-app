import { Column, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { QiblaProps } from './types';

const QiblaWidget = (props: QiblaProps) => {
  'widget';
  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#046739'), paddingAll(14)]}
    >
      <Text color='#E8C97A' style={{ fontSize: 9, fontWeight: '700', letterSpacing: 1.2}}>
        MASJID AS-SUNNAH
      </Text>
      <Text color='rgba(255,255,255,0.72)' style={{ fontSize: 11, fontWeight: '600'}}>
        {props.label}
      </Text>
      <Text color='#FFFFFF' style={{ fontSize: 34, fontWeight: '700'}}>
        {props.degrees}
      </Text>
      <Text color='rgba(255,255,255,0.82)' style={{ fontSize: 12, fontWeight: '500'}}>
        {props.direction}
      </Text>
      <Spacer />
      <Text color='rgba(255,255,255,0.55)' style={{ fontSize: 10}}>
        {props.hint}
      </Text>
    </Column>
  );
};

export default createWidget('QiblaWidget', QiblaWidget, {
  label: 'Qibla',
  degrees: '292°',
  direction: 'West-northwest',
  hint: 'From the masjid',
});

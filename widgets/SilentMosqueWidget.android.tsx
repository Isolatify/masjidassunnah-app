import { Column, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import type { SilentProps } from './types';

const SilentMosqueWidget = (props: SilentProps) => {
  'widget';
  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), background('#046739'), paddingAll(14)]}
    >
      <Text color='#E8C97A' style={{ fontSize: 9, fontWeight: '700', letterSpacing: 1.1}}>
        MASJID AS-SUNNAH
      </Text>
      <Text color='#FFFFFF' style={{ fontSize: 16, fontWeight: '600'}}>
        {props.label}
      </Text>
      <Text color='#FFFFFF' style={{ fontSize: 25, fontWeight: '700'}}>
        {props.state}
      </Text>
      <Spacer />
      <Text color='rgba(255,255,255,0.6)' style={{ fontSize: 10}}>
        {props.hint}
      </Text>
    </Column>
  );
};

export default createWidget('SilentMosqueWidget', SilentMosqueWidget, {
  label: 'Silent in Mosque',
  state: 'Off',
  hint: 'Quiet your phone at the masjid',
});

import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { SilentProps } from './types';

const SilentMosqueWidget = (props: SilentProps) => {
  'widget';
  return (
    <VStack
      alignment="leading"
      spacing={2}
      modifiers={[padding({ all: 14 }), containerBackground('#046739', 'widget')]}
    >
      <Text modifiers={[font({ size: 9, weight: 'bold' }), foregroundStyle('#E8C97A')]}>
        MASJID AS-SUNNAH
      </Text>
      <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle('#FFFFFF')]}>
        {props.label}
      </Text>
      <Text modifiers={[font({ size: 25, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>
        {props.state}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.6)')]}>
        {props.hint}
      </Text>
    </VStack>
  );
};

export default createWidget('SilentMosqueWidget', SilentMosqueWidget, {
  label: 'Silent in Mosque',
  state: 'Off',
  hint: 'Quiet your phone at the masjid',
});

import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import type { QiblaProps } from './types';

const QiblaWidget = (props: QiblaProps) => {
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
      <Text modifiers={[font({ size: 11, weight: 'semibold' }), foregroundStyle('rgba(255,255,255,0.75)')]}>
        {props.label}
      </Text>
      <Text modifiers={[font({ size: 34, weight: 'bold' }), foregroundStyle('#FFFFFF')]}>
        {props.degrees}
      </Text>
      <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle('rgba(255,255,255,0.82)')]}>
        {props.direction}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 10 }), foregroundStyle('rgba(255,255,255,0.55)')]}>
        {props.hint}
      </Text>
    </VStack>
  );
};

export default createWidget('QiblaWidget', QiblaWidget, {
  label: 'Qibla',
  degrees: '292°',
  direction: 'West-northwest',
  hint: 'From the masjid',
});

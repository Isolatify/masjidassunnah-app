import { Box, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  openURL,
  padding,
  size,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Card } from './card.android';
import { paletteFor, type QiblaProps } from './types';

/**
 * The Qibla card on Android.
 *
 * Glance has no `rotate` and no `border`, so the compass rose the iOS widget
 * draws cannot be turned here. Rather than ship a static, wrong-looking rose,
 * the Android card leads with the bearing and the direction to face — the
 * information the rose exists to give — and taps through to the live compass.
 */
const QiblaWidget = (props: QiblaProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://qibla'), fillMaxSize()]}>
      <Card dark={props.dark} label={props.label}>
        <Text
          color={p.onCard}
          maxLines={1}
          style={{ fontSize: 26, fontWeight: '700' }}
          modifiers={[fillMaxWidth()]}
        >
          {props.degrees}
        </Text>
        <Text
          color={p.onCardMuted}
          maxLines={1}
          style={{ fontSize: 10, fontWeight: '500' }}
          modifiers={[fillMaxWidth(), padding(0, 2, 0, 0)]}
        >
          {props.direction}
        </Text>
        <Text
          color={p.onCardMuted}
          maxLines={1}
          style={{ fontSize: 9 }}
          modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
        >
          {props.distance}
        </Text>

        <Row
          verticalAlignment="center"
          modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
        >
          <Box
            modifiers={[size(12, 2), cornerRadius(1), background(p.gold)]}
          />
          <Text
            color={p.gold}
            maxLines={1}
            style={{ fontSize: 9, fontWeight: '600' }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {props.hint}
          </Text>
        </Row>
      </Card>
    </Box>
  );
};

export default createWidget('QiblaWidget', QiblaWidget, {
  dark: false,
  label: 'Qibla',
  degrees: '292°',
  bearing: 292,
  direction: 'West-northwest',
  distance: '12,340 km to Makkah',
  hint: 'Open the compass',
});

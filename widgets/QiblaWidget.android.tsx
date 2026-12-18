import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  border,
  cornerRadius,
  fillMaxWidth,
  height,
  openURL,
  padding,
  rotate,
  size,
  width,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Card } from './card.android';
import { paletteFor, type QiblaProps } from './types';

/** Compass points, clockwise from the top. */
const POINTS = [
  { key: 'N', angle: 0 },
  { key: 'E', angle: 90 },
  { key: 'S', angle: 180 },
  { key: 'W', angle: 270 },
];

const ROSE = 108;

/**
 * A rose without a canvas: a hairline ring, the four compass points, and a
 * gold needle turned to the bearing. The top of the ring is the phone's
 * heading, so up on the widget means the direction the phone faces.
 */
const QiblaWidget = (props: QiblaProps) => {
  'widget';
  const p = paletteFor(props.dark);
  const bearing = Number(props.bearing) || 0;
  return (
    <Box modifiers={[openURL('masjidassunnah://qibla'), fillMaxWidth()]}>
      <Card dark={props.dark} label={props.label}>
        <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 10, 0, 0)]}>
          <Column modifiers={[fillMaxWidth(), padding(0, 10, 0, 0)]}>
            <Text
              color={p.onCard}
              maxLines={1}
              style={{ fontSize: 26, fontWeight: '700', letterSpacing: -0.6 }}
            >
              {props.degrees}
            </Text>
            <Text
              color={p.onCardMuted}
              maxLines={1}
              overflow="ellipsis"
              style={{ fontSize: 11, fontWeight: '500' }}
            >
              {props.direction}
            </Text>
            <Text
              color={p.onCardMuted}
              maxLines={1}
              overflow="ellipsis"
              style={{ fontSize: 10 }}
              modifiers={[padding(0, 6, 0, 0)]}
            >
              {props.distance}
            </Text>
          </Column>

          <Box
            contentAlignment="center"
            modifiers={[
              size(ROSE, ROSE),
              border(1, p.rim),
              cornerRadius(ROSE / 2),
            ]}
          >
            {POINTS.map((point) => (
              <Box
                key={point.key}
                contentAlignment="topCenter"
                modifiers={[size(ROSE, ROSE), rotate(point.angle)]}
              >
                <Text
                  color={point.key === 'N' ? p.gold : p.onCardMuted}
                  maxLines={1}
                  style={{ fontSize: 8.5, fontWeight: '700', letterSpacing: 0.5 }}
                  modifiers={[padding(0, 6, 0, 0)]}
                >
                  {point.key}
                </Text>
              </Box>
            ))}
            {/* The needle to the Qibla. */}
            <Box
              contentAlignment="topCenter"
              modifiers={[size(ROSE, ROSE), rotate(bearing)]}
            >
              <Box
                modifiers={[width(2), height(38), background(p.gold), cornerRadius(1)]}
              />
            </Box>
            <Box modifiers={[size(7, 7), background(p.gold), cornerRadius(4)]} />
          </Box>
        </Row>

        <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 8, 0, 0)]}>
          <Box modifiers={[size(14, 2), cornerRadius(1), background(p.gold)]} />
          <Text
            color={p.gold}
            maxLines={1}
            style={{ fontSize: 9.5, fontWeight: '600' }}
            modifiers={[weight(1), padding(6, 0, 0, 0)]}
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

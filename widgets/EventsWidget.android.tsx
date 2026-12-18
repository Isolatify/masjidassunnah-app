import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxWidth,
  openURL,
  padding,
  size,
  weight,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Card } from './card.android';
import { paletteFor, type EventsProps } from './types';

const EventsWidget = (props: EventsProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://events'), fillMaxWidth()]}>
      <Card dark={props.dark} label={props.label}>
        <Column modifiers={[fillMaxWidth(), padding(0, 9, 0, 0)]}>
          {props.items.map((item, index) => (
            <Row
              key={`${item.date}-${item.title}`}
              modifiers={[fillMaxWidth(), padding(0, index === 0 ? 0 : 9, 0, 8)]}
            >
              {/* The gold rule that marks an upcoming event in the list. */}
              <Box modifiers={[width(2), background(p.gold), cornerRadius(1)]} />
              <Column modifiers={[fillMaxWidth(), padding(9, 0, 0, 0)]}>
                {item.date ? (
                  <Text
                    color={p.gold}
                    maxLines={1}
                    overflow="ellipsis"
                    style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: 0.4 }}
                  >
                    {item.date.toUpperCase()}
                  </Text>
                ) : null}
                <Text
                  color={p.onCard}
                  maxLines={2}
                  overflow="ellipsis"
                  style={{ fontSize: 12.5, fontWeight: '600', lineHeight: 16 }}
                >
                  {item.title}
                </Text>
                {item.detail ? (
                  <Text
                    color={p.onCardMuted}
                    maxLines={1}
                    overflow="ellipsis"
                    style={{ fontSize: 10 }}
                  >
                    {item.detail}
                  </Text>
                ) : null}
              </Column>
            </Row>
          ))}
          <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 3, 0, 0)]}>
            <Box modifiers={[size(12, 2), cornerRadius(1), background(p.gold)]} />
            <Text
              color={p.onCardMuted}
              maxLines={1}
              overflow="ellipsis"
              style={{ fontSize: 9.5 }}
              modifiers={[weight(1), padding(6, 0, 0, 0)]}
            >
              {props.footer}
            </Text>
          </Row>
        </Column>
      </Card>
    </Box>
  );
};

export default createWidget('EventsWidget', EventsWidget, {
  dark: false,
  label: 'Masjid events',
  items: [
    { title: 'Umrah 2026/2027', date: 'Wed 30 Dec', detail: '7:30 PM' },
    { title: 'Weekly halaqah', date: 'Fri 18 Dec', detail: 'After Isha' },
  ],
  footer: 'Open the app for details',
});

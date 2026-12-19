import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  openURL,
  padding,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Bar, Card, Rule } from './card.android';
import { paletteFor, type EventsProps } from './types';

const EventsWidget = (props: EventsProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://events'), fillMaxSize()]}>
      <Card dark={props.dark} label={props.label}>
        {props.items.slice(0, 2).map((item, index) => (
          <Row
            key={`${item.date}-${item.title}`}
            modifiers={[fillMaxWidth(), padding(0, index === 0 ? 0 : 8, 0, 0)]}
          >
            {/* The gold rule that marks an upcoming event in the list. */}
            <Rule color={p.gold} height={26} />
            <Column modifiers={[fillMaxWidth(), padding(9, 0, 0, 0)]}>
              <Text
                color={p.onCard}
                maxLines={1}
                style={{ fontSize: 11.5, fontWeight: '600' }}
              >
                {item.title}
              </Text>
              <Text
                color={p.gold}
                maxLines={1}
                style={{ fontSize: 9, fontWeight: '600' }}
              >
                {[item.date, item.detail].filter(Boolean).join(' · ')}
              </Text>
            </Column>
          </Row>
        ))}

        <Row
          verticalAlignment="center"
          modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
        >
          <Bar color={p.gold} />
          <Text
            color={p.onCardMuted}
            maxLines={1}
            style={{ fontSize: 9 }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {props.footer}
          </Text>
        </Row>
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

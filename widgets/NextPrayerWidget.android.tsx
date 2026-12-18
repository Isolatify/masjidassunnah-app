import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxWidth,
  openURL,
  padding,
  size,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Card, Eyebrow, Rail } from './card.android';
import { paletteFor, type NextPrayerProps } from './types';

const NextPrayerWidget = (props: NextPrayerProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://prayer'), fillMaxWidth()]}>
      <Card
        dark={props.dark}
        label={props.label}
        right={
          <Row
            verticalArrangement="center"
            modifiers={[
              background(p.onCardFaint),
              cornerRadius(9),
              padding(7, 2, 7, 2),
            ]}
          >
            <Text
              color={p.gold}
              maxLines={1}
              style={{ fontSize: 8.5, fontWeight: '700', letterSpacing: 0.8 }}
            >
              {props.day.toUpperCase()}
            </Text>
          </Row>
        }
      >
        {/* The prayer, its Arabic name and the athan time. */}
        <Column modifiers={[fillMaxWidth(), padding(0, 8, 0, 0)]}>
          <Row verticalArrangement="center" modifiers={[fillMaxWidth()]}>
            <Text
              color={p.onCard}
              maxLines={1}
              style={{ fontSize: 27, fontWeight: '700', letterSpacing: -0.5 }}
              modifiers={[weight(1)]}
            >
              {props.name}
            </Text>
            {props.arabic ? (
              <Text
                color={p.gold}
                maxLines={1}
                style={{ fontSize: 15, fontWeight: '500' }}
                modifiers={[padding(8, 0, 0, 0)]}
              >
                {props.arabic}
              </Text>
            ) : null}
          </Row>
          <Text
            color={p.onCardMuted}
            maxLines={1}
            style={{ fontSize: 10.5, fontWeight: '500' }}
          >
            {props.time}
          </Text>
        </Column>

        {/* The countdown: the one number the card is for. */}
        <Text
          color={p.onCard}
          maxLines={1}
          style={{ fontSize: 30, fontWeight: '700', letterSpacing: -0.9 }}
          modifiers={[fillMaxWidth(), padding(0, 6, 0, 6)]}
        >
          {props.countdown}
        </Text>

        <Rail dark={props.dark} progress={props.progress ?? 0} width={160} />

        <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 9, 0, 0)]}>
          <Eyebrow color={p.onCardMuted}>{props.iqamahLabel}</Eyebrow>
          <Text
            color={p.onCard}
            maxLines={1}
            style={{ fontSize: 12, fontWeight: '600' }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {props.iqamah}
          </Text>
        </Row>

        <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 7, 0, 0)]}>
          <Box modifiers={[size(14, 2), cornerRadius(1), background(p.gold)]} />
          <Text
            color={p.gold}
            maxLines={1}
            overflow="ellipsis"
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

export default createWidget('NextPrayerWidget', NextPrayerWidget, {
  dark: false,
  label: 'Next prayer',
  name: 'Fajr',
  arabic: 'الفجر',
  time: '4:24 AM',
  day: 'Today',
  countdown: '02:14:09',
  iqamah: '4:44 AM',
  iqamahLabel: 'Iqamah',
  hint: 'Full timetable',
  progress: 0.32,
});

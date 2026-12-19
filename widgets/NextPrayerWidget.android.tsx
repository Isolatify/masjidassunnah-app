import { Box, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  openURL,
  padding,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Card, Eyebrow, Rail } from './card.android';
import { paletteFor, type NextPrayerProps } from './types';

const NextPrayerWidget = (props: NextPrayerProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://prayer'), fillMaxSize()]}>
      <Card
        dark={props.dark}
        label={props.label}
        right={
          <Row
            modifiers={[
              background(p.onCardFaint),
              cornerRadius(9),
              padding(7, 2, 7, 2),
            ]}
          >
            <Text
              color={p.gold}
              maxLines={1}
              style={{ fontSize: 8, fontWeight: '700' }}
            >
              {props.day.toUpperCase()}
            </Text>
          </Row>
        }
      >
        <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Text
            color={p.onCard}
            maxLines={1}
            style={{ fontSize: 20, fontWeight: '700' }}
          >
            {props.name}
          </Text>
          {props.arabic ? (
            <Text
              color={p.gold}
              maxLines={1}
              style={{ fontSize: 12, fontWeight: '500' }}
              modifiers={[padding(8, 0, 0, 0)]}
            >
              {props.arabic}
            </Text>
          ) : null}
        </Row>

        <Text
          color={p.onCard}
          maxLines={1}
          style={{ fontSize: 20, fontWeight: '700' }}
          modifiers={[padding(0, 2, 0, 2)]}
        >
          {props.countdown}
        </Text>

        <Rail dark={props.dark} progress={props.progress ?? 0} railWidth={86} />

        <Row verticalAlignment="center" modifiers={[padding(0, 5, 0, 0)]}>
          <Eyebrow color={p.onCardMuted}>{props.iqamahLabel}</Eyebrow>
          <Text
            color={p.onCard}
            maxLines={1}
            style={{ fontSize: 10, fontWeight: '600' }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {props.iqamah}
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

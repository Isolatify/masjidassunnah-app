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
import { Card, Eyebrow } from './card.android';
import { paletteFor, type PrayerTimesProps } from './types';

const NAME_WIDTH = 96;
const TIME_WIDTH = 64;

const PrayerTimesWidget = (props: PrayerTimesProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://prayer'), fillMaxWidth()]}>
      <Card dark={props.dark} label={props.label}>
        <Text
          color={p.onCardMuted}
          maxLines={1}
          overflow="ellipsis"
          style={{ fontSize: 10, fontWeight: '500' }}
          modifiers={[fillMaxWidth(), padding(0, 7, 0, 0)]}
        >
          {props.dateLabel}
        </Text>

        {/* Column headings, so two times per row are never ambiguous. */}
        <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 7, 0, 1)]}>
          <Box modifiers={[width(NAME_WIDTH)]} />
          <Box modifiers={[width(TIME_WIDTH)]}>
            <Eyebrow color={p.onCardMuted} align="right">
              {props.athanLabel}
            </Eyebrow>
          </Box>
          <Box modifiers={[width(TIME_WIDTH)]}>
            <Eyebrow color={p.onCardMuted} align="right">
              {props.iqamahLabel}
            </Eyebrow>
          </Box>
        </Row>

        {props.rows.map((row) => {
          const next = props.highlight != null && row.name === props.highlight;
          return (
            <Row
              key={row.name}
              verticalArrangement="center"
              modifiers={[fillMaxWidth(), padding(0, 2, 0, 0)]}
            >
              <Row verticalArrangement="center" modifiers={[width(NAME_WIDTH)]}>
                <Box
                  modifiers={[
                    size(4, 4),
                    cornerRadius(2),
                    background(next ? p.gold : p.onCardFaint),
                  ]}
                />
                <Text
                  color={next ? p.gold : p.onCard}
                  maxLines={1}
                  overflow="ellipsis"
                  style={{ fontSize: 12, fontWeight: next ? '700' : '500' }}
                  modifiers={[padding(6, 0, 0, 0)]}
                >
                  {row.name}
                </Text>
              </Row>
              <Text
                color={next ? p.onCard : p.onCardMuted}
                maxLines={1}
                style={{
                  fontSize: 12,
                  fontWeight: next ? '700' : '500',
                  textAlign: 'right',
                }}
                modifiers={[width(TIME_WIDTH - 6)]}
              >
                {row.athan}
              </Text>
              <Text
                color={next ? p.gold : p.onCardMuted}
                maxLines={1}
                style={{
                  fontSize: 12,
                  fontWeight: next ? '600' : '400',
                  textAlign: 'right',
                }}
                modifiers={[width(TIME_WIDTH)]}
              >
                {row.iqamah}
              </Text>
            </Row>
          );
        })}

        <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}>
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
      </Card>
    </Box>
  );
};

export default createWidget('PrayerTimesWidget', PrayerTimesWidget, {
  dark: false,
  label: 'Prayer times',
  dateLabel: 'Thursday, 18 December',
  rows: [
    { name: 'Fajr', athan: '4:04 AM', iqamah: '4:24 AM' },
    { name: 'Shuruq', athan: '5:40 AM', iqamah: '—' },
    { name: 'Dhuhr', athan: '12:50 PM', iqamah: '1:30 PM' },
    { name: 'Asr', athan: '4:35 PM', iqamah: '4:55 PM' },
    { name: 'Maghrib', athan: '8:01 PM', iqamah: '8:06 PM' },
    { name: 'Isha', athan: '9:38 PM', iqamah: '9:48 PM' },
  ],
  highlight: 'Dhuhr',
  athanLabel: 'Athan',
  iqamahLabel: 'Iqamah',
  footer: 'Masjid As-Sunnah',
});

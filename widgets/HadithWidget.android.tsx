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
import { paletteFor, type HadithProps } from './types';

const HadithWidget = (props: HadithProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://hadith'), fillMaxWidth()]}>
      <Card dark={props.dark} label={props.label}>
        <Column modifiers={[fillMaxWidth(), padding(0, 9, 0, 0)]}>
          {props.arabic ? (
            <Text
              color={p.gold}
              maxLines={1}
              overflow="ellipsis"
              style={{ fontSize: 14, fontWeight: '500', textAlign: 'right' }}
              modifiers={[fillMaxWidth(), padding(0, 0, 0, 6)]}
            >
              {props.arabic}
            </Text>
          ) : null}

          {/* A gold rule down the left of the narration, as in the app. */}
          <Row modifiers={[fillMaxWidth()]}>
            <Box modifiers={[width(2), background(p.gold), cornerRadius(1)]} />
            <Text
              color={p.onCard}
              maxLines={4}
              overflow="ellipsis"
              style={{ fontSize: 12.5, fontWeight: '500', lineHeight: 17 }}
              modifiers={[fillMaxWidth(), padding(9, 0, 0, 0)]}
            >
              {props.text}
            </Text>
          </Row>

          <Row verticalArrangement="center" modifiers={[fillMaxWidth(), padding(0, 9, 0, 0)]}>
            <Box modifiers={[size(12, 2), cornerRadius(1), background(p.gold)]} />
            <Text
              color={p.onCardMuted}
              maxLines={1}
              overflow="ellipsis"
              style={{ fontSize: 10 }}
              modifiers={[weight(1), padding(6, 0, 0, 0)]}
            >
              {props.source}
            </Text>
          </Row>
        </Column>
      </Card>
    </Box>
  );
};

export default createWidget('HadithWidget', HadithWidget, {
  dark: false,
  label: 'Hadith of the day',  text: 'The best of you are those who learn the Quran and teach it.',
  source: 'Sahih al-Bukhari · Bukhari 5027',
  arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.',
  hint: 'Read in the app',
});

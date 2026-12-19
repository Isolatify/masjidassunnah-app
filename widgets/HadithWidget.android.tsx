import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  fillMaxSize,
  fillMaxWidth,
  openURL,
  padding,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';
import { Bar, Card, Rule } from './card.android';
import { paletteFor, type HadithProps } from './types';

const HadithWidget = (props: HadithProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <Box modifiers={[openURL('masjidassunnah://hadith'), fillMaxSize()]}>
      <Card dark={props.dark} label={props.label}>
        {props.arabic ? (
          <Text
            color={p.gold}
            maxLines={1}
            style={{ fontSize: 12, fontWeight: '500', textAlign: 'right' }}
            modifiers={[fillMaxWidth(), padding(0, 0, 0, 5)]}
          >
            {props.arabic}
          </Text>
        ) : null}

        {/* A gold rule down the left of the narration, as in the app. */}
        <Row modifiers={[fillMaxWidth()]}>
          <Rule color={p.gold} height={26} />
          <Text
            color={p.onCard}
            maxLines={2}
            style={{ fontSize: 11.5, fontWeight: '500' }}
            modifiers={[fillMaxWidth(), padding(8, 0, 0, 0)]}
          >
            {props.text}
          </Text>
        </Row>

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
            {props.source}
          </Text>
        </Row>
      </Card>
    </Box>
  );
};

export default createWidget('HadithWidget', HadithWidget, {
  dark: false,
  label: 'Hadith of the day',
  text: 'The best of you are those who learn the Quran and teach it.',
  source: 'Sahih al-Bukhari · Bukhari 5027',
  arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ.',
  hint: 'Read in the app',
});

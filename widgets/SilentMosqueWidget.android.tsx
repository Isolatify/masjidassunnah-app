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
import { paletteFor, type SilentProps } from './types';

const SilentMosqueWidget = (props: SilentProps) => {
  'widget';
  const p = paletteFor(props.dark);
  const on = props.active === true;
  return (
    <Box
      modifiers={[
        openURL('masjidassunnah://settings/silent-mosque'),
        fillMaxSize(),
      ]}
    >
      <Card
        dark={props.dark}
        label={props.label}
        right={
          <Row
            verticalAlignment="center"
            modifiers={[
              background(on ? p.gold : p.onCardFaint),
              cornerRadius(10),
              padding(8, 3, 8, 3),
            ]}
          >
            <Box
              modifiers={[
                size(5, 5),
                cornerRadius(3),
                background(on ? p.pillText : p.onCardMuted),
              ]}
            />
            <Text
              color={on ? p.pillText : p.onCardMuted}
              maxLines={1}
              style={{ fontSize: 8.5, fontWeight: '700' }}
              modifiers={[padding(5, 0, 0, 0)]}
            >
              {props.scope.toUpperCase()}
            </Text>
          </Row>
        }
      >
        <Text
          color={p.onCard}
          maxLines={1}
          style={{ fontSize: 18, fontWeight: '700' }}
          modifiers={[fillMaxWidth()]}
        >
          {props.state}
        </Text>
        <Text
          color={p.onCardMuted}
          maxLines={2}
          style={{ fontSize: 9.5 }}
          modifiers={[fillMaxWidth(), padding(0, 5, 0, 0)]}
        >
          {props.hint}
        </Text>

        <Row
          verticalAlignment="center"
          modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}
        >
          <Box
            modifiers={[
              size(12, 2),
              cornerRadius(1),
              background(on ? p.gold : p.onCardFaint),
            ]}
          />
          <Text
            color={on ? p.gold : p.onCardMuted}
            maxLines={1}
            style={{ fontSize: 8.5, fontWeight: '700' }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {props.scope.toUpperCase()}
          </Text>
        </Row>
      </Card>
    </Box>
  );
};

export default createWidget('SilentMosqueWidget', SilentMosqueWidget, {
  dark: false,
  label: 'Silent in Mosque',
  state: 'Quiet in the masjid',
  scope: 'Off',
  hint: 'Silences media and calls while you are here. Favourites can still ring.',
  active: false,
});

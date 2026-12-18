import { HStack, Image, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  cornerRadius,
  font,
  foregroundStyle,
  frame,
  kerning,
  lineHeight,
  lineLimit,
  padding,
  strokeBorder,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { Rule } from './primitives.ios';
import { paletteFor, type EventsProps } from './types';

const EventsWidget = (props: EventsProps) => {
  'widget';
  const p = paletteFor(props.dark);
  return (
    <ZStack
      alignment="topLeading"
      modifiers={[containerBackground(p.cardTop, 'widget'), cornerRadius(26)]}
    >
      <Text
        modifiers={[
          cornerRadius(26),
          frame({ maxWidth: Infinity, maxHeight: Infinity }),
          background({
            type: 'linearGradient',
            colors: [p.cardTop, p.cardBottom],
            startPoint: { x: 0, y: 0 },
            endPoint: { x: 0.85, y: 1 },
          }),
          strokeBorder({ content: p.edge, cornerRadius: 26 }),
        ]}
      >
        {}
      </Text>

      <VStack alignment="leading" spacing={0} modifiers={[padding({ all: 14 })]}>
        <HStack spacing={6}>
          <Image systemName="calendar" size={10} color={p.gold} />
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'bold' }),
              foregroundStyle(p.gold),
              kerning(1.1),
              textCase('uppercase'),
              lineLimit(1),
            ]}
          >
            {props.label}
          </Text>
        </HStack>

        {props.items.map((item, index) => (
          <HStack
            key={`${item.date}-${item.title}`}
            alignment="top"
            spacing={9}
            modifiers={[padding({ top: index === 0 ? 9 : 8 })]}
          >
            {/* The gold rule that marks an upcoming event in the list. */}
            <Rule color={p.gold} radius={1} />
            <VStack alignment="leading" spacing={1}>
              {item.date ? (
                <Text
                  modifiers={[
                    font({ size: 9.5, weight: 'bold' }),
                    foregroundStyle(p.gold),
                    kerning(0.4),
                    textCase('uppercase'),
                    lineLimit(1),
                  ]}
                >
                  {item.date}
                </Text>
              ) : null}
              <Text
                modifiers={[
                  font({ size: 12.5, weight: 'semibold' }),
                  foregroundStyle(p.onCard),
                  lineHeight(16),
                  lineLimit(2),
                ]}
              >
                {item.title}
              </Text>
              {item.detail ? (
                <Text
                  modifiers={[
                    font({ size: 10 }),
                    foregroundStyle(p.onCardMuted),
                    lineLimit(1),
                  ]}
                >
                  {item.detail}
                </Text>
              ) : null}
            </VStack>
          </HStack>
        ))}

        <HStack spacing={6} modifiers={[padding({ top: 6 })]}>
          <Rule color={p.gold} radius={1} />
          <Text
            modifiers={[font({ size: 9.5 }), foregroundStyle(p.onCardMuted), lineLimit(1)]}
          >
            {props.footer}
          </Text>
        </HStack>
      </VStack>
    </ZStack>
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

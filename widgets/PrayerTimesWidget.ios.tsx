import { HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  background,
  containerBackground,
  cornerRadius,
  font,
  foregroundStyle,
  frame,
  kerning,
  lineLimit,
  monospacedDigit,
  padding,
  strokeBorder,
  textCase,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';
import { Rule } from './primitives.ios';
import { paletteFor, type PrayerTimesProps } from './types';

const PrayerTimesWidget = (props: PrayerTimesProps) => {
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
          <Image systemName="clock.fill" size={10} color={p.gold} />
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
          <Spacer />
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'medium' }),
              foregroundStyle(p.onCardMuted),
              lineLimit(1),
            ]}
          >
            {props.dateLabel}
          </Text>
        </HStack>

        {/* Column headings, aligned to the right edge of each time column. */}
        <HStack spacing={0} modifiers={[padding({ top: 8 })]}>
          <Spacer />
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'semibold' }),
              foregroundStyle(p.onCardMuted),
              kerning(0.9),
              textCase('uppercase'),
              padding({ trailing: 26 }),
            ]}
          >
            {props.athanLabel}
          </Text>
          <Text
            modifiers={[
              font({ size: 9.5, weight: 'semibold' }),
              foregroundStyle(p.onCardMuted),
              kerning(0.9),
              textCase('uppercase'),
            ]}
          >
            {props.iqamahLabel}
          </Text>
        </HStack>

        {props.rows.map((row) => {
          const next = props.highlight != null && row.name === props.highlight;
          return (
            <HStack key={row.name} spacing={5} modifiers={[padding({ top: 3 })]}>
              <Rule
                color={next ? p.gold : p.onCardFaint}
                radius={2}
                height={12}
              />
              <Text
                modifiers={[
                  font({ size: 12, weight: next ? 'bold' : 'medium' }),
                  foregroundStyle(next ? p.gold : p.onCard),
                  lineLimit(1),
                ]}
              >
                {row.name}
              </Text>
              <Spacer />
              <Text
                modifiers={[
                  font({ size: 12, weight: next ? 'bold' : 'medium' }),
                  foregroundStyle(next ? p.onCard : p.onCardMuted),
                  monospacedDigit(),
                  lineLimit(1),
                  padding({ trailing: 26 }),
                ]}
              >
                {row.athan}
              </Text>
              <Text
                modifiers={[
                  font({ size: 12, weight: next ? 'semibold' : 'regular' }),
                  foregroundStyle(next ? p.gold : p.onCardMuted),
                  monospacedDigit(),
                  lineLimit(1),
                ]}
              >
                {row.iqamah}
              </Text>
            </HStack>
          );
        })}

        <Spacer />

        <HStack spacing={6} modifiers={[padding({ top: 6 })]}>
          <Rule color={p.gold} height={12} />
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

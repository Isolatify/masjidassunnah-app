import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  padding,
  size,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import type { ReactNode } from 'react';
import { paletteFor } from './types';

/**
 * The widget card, drawn in Jetpack Compose so it matches the tiles shown in
 * the app: a deep green gradient, a gold hairline, a rim, a header of gold
 * mark + uppercase label, then the body.
 *
 * Compose's JS surface has no gradient, so the depth is built honestly: equal
 * bands of a white wash that thins toward the bottom over a black veil that
 * deepens. Six steps read as a soft ramp, and the hairline plus rim make the
 * card look raised rather than flat.
 */
export function Card({
  dark,
  label,
  right,
  children,
}: {
  dark: boolean;
  label: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  const p = paletteFor(dark);
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(26), background(p.cardBottom)]}>
      <Column modifiers={[fillMaxSize()]}>
        {WASH.map((alpha, index) => (
          <Box
            key={`wash-${index}`}
            modifiers={[
              fillMaxWidth(),
              weight(1),
              background(`rgba(255,255,255,${alpha})`),
            ]}
          />
        ))}
      </Column>
      <Column modifiers={[fillMaxSize()]}>
        {VEIL.map((alpha, index) => (
          <Box
            key={`veil-${index}`}
            modifiers={[
              fillMaxWidth(),
              weight(1),
              background(`rgba(2,16,10,${alpha})`),
            ]}
          />
        ))}
      </Column>

      <Column modifiers={[fillMaxSize(), padding(14, 13, 14, 13)]}>
        <Row verticalArrangement="center" modifiers={[fillMaxWidth()]}>
          <Box modifiers={[size(5, 5), background(p.gold), cornerRadius(3)]} />
          <Text
            color={p.gold}
            maxLines={1}
            overflow="ellipsis"
            style={{ fontSize: 9.5, fontWeight: '700', letterSpacing: 1.1 }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {label.toUpperCase()}
          </Text>
          {/* Compose needs a weighted filler to push the right slot over. */}
          <Box modifiers={[weight(1)]} />
          {right}
        </Row>
        <Column modifiers={[fillMaxWidth(), weight(1)]}>{children}</Column>
      </Column>
    </Box>
  );
}

/** Opacity of the top wash per band: bright at the top, fading down. */
const WASH = [0.11, 0.08, 0.058, 0.04, 0.024, 0.012];
/** The ink that settles at the bottom of the card. */
const VEIL = [0, 0.018, 0.04, 0.07, 0.1, 0.14];

/** The thin rail under the countdown, filled to `progress`. */
export function Rail({
  dark,
  progress,
  width: railWidth = 150,
}: {
  dark: boolean;
  progress: number;
  width?: number;
}) {
  const p = paletteFor(dark);
  const pct = Math.max(0, Math.min(1, Number(progress) || 0));
  return (
    <Box modifiers={[size(railWidth, 3), cornerRadius(2), background(p.onCardFaint)]}>
      <Box
        modifiers={[
          size(Math.max(3, Math.round(railWidth * pct)), 3),
          cornerRadius(2),
          background(p.gold),
        ]}
      />
    </Box>
  );
}

/** A small caps label, the way the app writes "Athan" and "Iqamah". */
export function Eyebrow({
  color,
  children,
  align,
}: {
  color: string;
  children: string;
  align?: 'left' | 'right';
}) {
  return (
    <Text
      color={color}
      maxLines={1}
      overflow="ellipsis"
      style={{
        fontSize: 9.5,
        fontWeight: '600',
        letterSpacing: 0.9,
        textAlign: align ?? 'left',
      }}
    >
      {children.toUpperCase()}
    </Text>
  );
}

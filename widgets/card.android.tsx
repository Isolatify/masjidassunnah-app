import { Box, Column, Row, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  size,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import type { ReactNode } from 'react';
import { paletteFor } from './types';

/**
 * The widget card on Android.
 *
 * expo-widgets draws Android widgets through Glance, and Glance accepts only a
 * small set of modifiers: padding, paddingAll, size, width, height,
 * wrapContent*, fillMax*, background (a flat colour), cornerRadius, clickable
 * and openURL. Everything else — `weight`, `border`, `rotate`, `offset`,
 * `align`, gradients — is **silently dropped** (see `toPeekModifier` in
 * ExpoWidgetEmittableTree.kt). An earlier version of these cards leaned on
 * `weight` for the gradient bands and the spacers, so on a phone every spacer
 * collapsed, the content jammed to the left, and the card read as a flat
 * rectangle. This file uses only what survives.
 */

/** Blend two `#rrggbb` colours; the banded stand-in for a gradient. */
export function mix(from: string, to: string, amount: number): string {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const t = Math.max(0, Math.min(1, amount));
  const ch = (shift: number) => {
    const x = (a >> shift) & 255;
    const y = (b >> shift) & 255;
    return Math.round(x + (y - x) * t);
  };
  return `#${[ch(16), ch(8), ch(0)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Bands are painted as solid colours: Glance has no gradient. */
const BANDS = 8;
const BAND_HEIGHT = 20;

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
        {Array.from({ length: BANDS }, (_, i) => (
          <Box
            key={`band-${i}`}
            modifiers={[
              fillMaxWidth(),
              height(BAND_HEIGHT),
              background(mix(p.cardTop, p.cardBottom, i / (BANDS - 1))),
            ]}
          />
        ))}
      </Column>

      <Column modifiers={[fillMaxSize(), padding(12, 10, 12, 10)]}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Box modifiers={[size(5, 5), cornerRadius(3), background(p.gold)]} />
          <Text
            color={p.gold}
            maxLines={1}
            style={{ fontSize: 9, fontWeight: '700' }}
            modifiers={[padding(6, 0, 0, 0)]}
          >
            {label.toUpperCase()}
          </Text>
          {right ? (
            <Box
              contentAlignment="centerEnd"
              modifiers={[fillMaxWidth(), padding(6, 0, 0, 0)]}
            >
              {right}
            </Box>
          ) : null}
        </Row>
        <Column modifiers={[fillMaxWidth(), padding(0, 6, 0, 0)]}>{children}</Column>
      </Column>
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
      style={{
        fontSize: 8.5,
        fontWeight: '600',
        textAlign: align ?? 'left',
      }}
    >
      {children.toUpperCase()}
    </Text>
  );
}

/** The thin rail under the countdown, filled to `progress`. */
export function Rail({
  dark,
  progress,
  railWidth = 150,
}: {
  dark: boolean;
  progress: number;
  railWidth?: number;
}) {
  const p = paletteFor(dark);
  const pct = Math.max(0.06, Math.min(1, Number(progress) || 0));
  return (
    <Box modifiers={[size(railWidth, 3), cornerRadius(2), background(p.onCardFaint)]}>
      <Box
        modifiers={[
          size(Math.max(4, Math.round(railWidth * pct)), 3),
          cornerRadius(2),
          background(p.gold),
        ]}
      />
    </Box>
  );
}

/** A gold rule: the 2 pt bar that marks a quote, an event or a hint. */
export function Rule({ color, height: h = 12 }: { color: string; height?: number }) {
  return <Box modifiers={[size(2, h), cornerRadius(1), background(color)]} />;
}

/** The horizontal gold rule used above a footer. */
export function Bar({ color }: { color: string }) {
  return <Box modifiers={[width(14), height(2), cornerRadius(1), background(color)]} />;
}

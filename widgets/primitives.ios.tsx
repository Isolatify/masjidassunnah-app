import { HStack, Text, VStack } from '@expo/ui/swift-ui';
import { background, cornerRadius, frame } from '@expo/ui/swift-ui/modifiers';

/**
 * A gold rule: the small line that marks a quotation, an upcoming event, or
 * the row being counted down to. SwiftUI stacks need a child, so the visible
 * line is a 2 pt square inside the gold bar; `width` is its thickness.
 */
export function Rule({
  color,
  radius = 1,
  width = 2,
  height = 14,
}: {
  color: string;
  radius?: number;
  width?: number;
  height?: number;
}) {
  return (
    <VStack modifiers={[background(color), cornerRadius(radius), frame({ width })]}>
      <Text modifiers={[frame({ height })]}>{' '}</Text>
    </VStack>
  );
}

/** A hairline plane used for the card's gradient and its gold edge. */
export function Plane({
  gradient,
  edge,
}: {
  gradient: [string, string];
  edge: string;
}) {
  return (
    <VStack modifiers={[cornerRadius(26), frame({ maxWidth: Infinity, maxHeight: Infinity })]}>
      <Text modifiers={[frame({ height: 400 })]}>{' '}</Text>
    </VStack>
  );
}
